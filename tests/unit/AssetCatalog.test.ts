import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { EIRA_PORTRAIT_ASSET, HAVENWOOD_RUNTIME_ASSETS } from '../../src/game/world/AssetCatalog';

describe('runtime asset catalog', () => {
  it('keeps the React portrait separate from the Phaser Havenwood preload list', () => {
    expect(HAVENWOOD_RUNTIME_ASSETS.map((asset) => asset.key)).toEqual(['havenwood-far-runtime-v01']);
    expect(EIRA_PORTRAIT_ASSET).toMatchObject({
      key: 'dialogue-portrait-eira-v01',
      url: '/assets/characters/npc/eira-portrait-runtime_v01.webp',
      width: 232,
      height: 284,
    });
  });

  it('ships the declared portrait source, alpha source, and WebP runtime dimensions', () => {
    const source = readFileSync(new URL('../../public/assets/characters/npc/eira-portrait-source_v01.png', import.meta.url));
    expect(source.subarray(1, 4).toString('ascii')).toBe('PNG');
    expect(source.readUInt32BE(16)).toBe(928);
    expect(source.readUInt32BE(20)).toBe(1136);
    expect(source[25]).toBe(2); // composited truecolour RGB

    const alphaSource = readFileSync(new URL('../../public/assets/characters/npc/eira-portrait-alpha-source_v01.png', import.meta.url));
    expect(alphaSource.readUInt32BE(16)).toBe(1024);
    expect(alphaSource.readUInt32BE(20)).toBe(1536);
    expect(alphaSource[25]).toBe(6); // truecolour with alpha

    const webp = readFileSync(new URL('../../public/assets/characters/npc/eira-portrait-runtime_v01.webp', import.meta.url));
    expect(webp.subarray(0, 4).toString('ascii')).toBe('RIFF');
    expect(webp.subarray(8, 12).toString('ascii')).toBe('WEBP');
    expect(webp.subarray(12, 16).toString('ascii')).toBe('VP8 ');
    expect(webp.readUInt16LE(26) & 0x3fff).toBe(EIRA_PORTRAIT_ASSET.width);
    expect(webp.readUInt16LE(28) & 0x3fff).toBe(EIRA_PORTRAIT_ASSET.height);
  });
});
