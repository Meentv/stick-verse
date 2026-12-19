/** Runtime image metadata shared by scene loaders and renderers. */
export const HAVENWOOD_FAR_ASSET = {
  key: 'havenwood-far-runtime-v01',
  url: '/assets/environments/verdant-reach/havenwood-far-runtime_v01.webp',
  width: 960,
  height: 540,
} as const;

/** React dialogue portrait metadata; this is not a Phaser sprite or animation cell. */
export const EIRA_PORTRAIT_ASSET = {
  key: 'dialogue-portrait-eira-v01',
  url: '/assets/characters/npc/eira-portrait-runtime_v01.webp',
  width: 232,
  height: 284,
} as const;

export const HAVENWOOD_RUNTIME_ASSETS = [HAVENWOOD_FAR_ASSET] as const;
