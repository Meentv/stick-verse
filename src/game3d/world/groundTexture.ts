import { mulberry32 } from '../cinematic/cinematicMath';

export const GROUND_TEXTURE_SIZE = 128;
const GROUND_TEXTURE_SEED = 0x6a11f00d;

/** Seeded, low-contrast grayscale multiplied by the existing forest material color. */
export function createGroundTextureData(size = GROUND_TEXTURE_SIZE, seed = GROUND_TEXTURE_SEED): Uint8Array {
  if (!Number.isInteger(size) || size <= 0) throw new RangeError('Ground texture size must be a positive integer.');
  const random = mulberry32(seed);
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const broad = Math.sin(x * 0.11) + Math.cos(y * 0.083) + Math.sin((x + y) * 0.047);
      const value = Math.max(228, Math.min(255, Math.round(242 + broad * 4 + (random() - 0.5) * 4)));
      const offset = (y * size + x) * 4;
      data[offset] = value;
      data[offset + 1] = value;
      data[offset + 2] = value;
      data[offset + 3] = 255;
    }
  }
  return data;
}
