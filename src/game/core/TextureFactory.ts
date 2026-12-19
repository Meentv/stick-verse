import Phaser from 'phaser';
import type { NPCDefinition } from '../data/npcs';
import type { EnemyDefinition } from '../combat/CombatSystem';
import { createDefaultAppearance } from '../state/GameState';
import type { Appearance } from '../state/GameState';

const color = (hex: string): number => Number.parseInt(hex.slice(1), 16);
const INK = 0x101c1b;

function line(g: Phaser.GameObjects.Graphics, x1: number, y1: number, x2: number, y2: number, outer: number, inner: number, hex: string | number): void {
  g.lineStyle(outer, INK, 1).lineBetween(x1, y1, x2, y2);
  g.lineStyle(inner, typeof hex === 'string' ? color(hex) : hex, 1).lineBetween(x1, y1, x2, y2);
}

function createPlayerTexture(scene: Phaser.Scene, a: Appearance): void {
  const g = scene.add.graphics();
  const tall = a.bodyPreset === 'tall';
  const compact = a.bodyPreset === 'compact';
  const headY = tall ? 11 : compact ? 18 : 14;
  const shoulderY = headY + 12;
  const hipY = tall ? 42 : compact ? 43 : 44;
  const footY = tall ? 61 : compact ? 57 : 60;
  const headRx = a.headShape === 'angular' ? 8 : a.headShape === 'soft' ? 10 : 9;
  const headRy = a.facialStructure === 'sharp' ? 11 : a.facialStructure === 'soft' ? 8 : 10;
  const outfit = color(a.outfitColor);

  if (a.cosmeticEffect !== 'none') {
    g.fillStyle(a.cosmeticEffect === 'embers' ? 0xd89b4a : 0x78c6c2, 0.75);
    g.fillCircle(9, 26, 1.8); g.fillCircle(55, 19, 1.5); g.fillCircle(53, 45, 2);
  }
  if (a.outfitStyle === 'cloak') {
    g.fillStyle(outfit, 0.48).lineStyle(2, INK, 1);
    g.fillPoints([new Phaser.Math.Vector2(26, shoulderY), new Phaser.Math.Vector2(38, shoulderY), new Phaser.Math.Vector2(48, footY - 3), new Phaser.Math.Vector2(17, footY - 3)], true);
  }

  line(g, 30, hipY, 21, footY - 7, 7, 4, a.trouserColor);
  line(g, 35, hipY, 44, footY - 7, 7, 4, a.trouserColor);
  line(g, 21, footY - 8, 17, footY, 8, 5, a.bootColor);
  line(g, 44, footY - 8, 48, footY, 8, 5, a.bootColor);
  line(g, 28, shoulderY + 3, 17, hipY - 3, 7, 4, a.skinColor);
  line(g, 37, shoulderY + 3, 48, hipY - 5, 7, 4, a.skinColor);
  g.fillStyle(color(a.gloveColor)).fillCircle(17, hipY - 3, 3).fillCircle(48, hipY - 5, 3);

  if (a.outfitStyle === 'traveler') line(g, 32, shoulderY - 2, 32, hipY, 12, 8, a.outfitColor);
  else {
    g.fillStyle(outfit).lineStyle(3, INK, 1);
    const width = a.outfitStyle === 'armor' ? 22 : 19;
    g.fillRoundedRect(32 - width / 2, shoulderY - 4, width, hipY - shoulderY + 7, 3);
    if (a.outfitStyle === 'armor') {
      g.lineStyle(1.5, 0xe7d8b5, 0.6).lineBetween(23, shoulderY + 5, 41, shoulderY + 5).lineBetween(23, shoulderY + 12, 41, shoulderY + 12);
    }
    if (a.outfitStyle === 'jacket') g.lineStyle(1.5, 0xe7d8b5, 0.8).lineBetween(32, shoulderY - 2, 32, hipY + 1);
  }

  // Head shape and facial structure use different geometry, not only colour.
  g.fillStyle(color(a.skinColor)).lineStyle(3, INK, 1);
  if (a.headShape === 'angular') {
    g.fillPoints([
      new Phaser.Math.Vector2(32 - headRx, headY - 3), new Phaser.Math.Vector2(32, headY - headRy),
      new Phaser.Math.Vector2(32 + headRx, headY - 3), new Phaser.Math.Vector2(32, headY + headRy),
    ], true);
  } else {
    g.fillEllipse(32, headY, headRx * 2, headRy * 2);
  }

  // Hair silhouettes and accessories.
  g.fillStyle(color(a.hairColor)).lineStyle(2, INK, 1);
  if (a.hairStyle === 'cloud') {
    g.fillCircle(25, headY - 7, 6).fillCircle(33, headY - 10, 7).fillCircle(41, headY - 6, 6);
  } else if (a.hairStyle === 'wave') {
    g.lineStyle(6, color(a.hairColor), 1).lineBetween(23, headY - 5, 22, headY + 12).lineBetween(41, headY - 5, 43, headY + 12);
    g.lineStyle(5, color(a.hairColor), 1).lineBetween(24, headY - 7, 40, headY - 8);
  } else if (a.hairStyle === 'tie') {
    g.lineStyle(5, color(a.hairColor), 1).lineBetween(24, headY - 7, 40, headY - 7).lineBetween(40, headY - 5, 48, headY + 12);
  } else {
    g.lineStyle(6, color(a.hairColor), 1).lineBetween(24, headY - 6, 40, headY - 6);
  }
  if (a.hairAccessory === 'clip') g.lineStyle(2, 0xd89b4a, 1).lineBetween(24, headY - 8, 29, headY - 10);
  if (a.hairAccessory === 'beads') g.fillStyle(0xe2c977).fillCircle(47, headY + 7, 1.8).fillCircle(48, headY + 12, 1.8);

  // Readable side-view face.
  g.fillStyle(color(a.eyeColor));
  if (a.eyeShape === 'round') g.fillCircle(36, headY, 1.5);
  else g.lineStyle(1.5, color(a.eyeColor), 1).lineBetween(34, headY, 38, headY + (a.eyeShape === 'sharp' ? -1 : 1));
  g.lineStyle(1.3, color(a.hairColor), 1);
  if (a.eyebrows === 'stern') g.lineBetween(34, headY - 4, 39, headY - 2);
  else if (a.eyebrows === 'raised') g.lineBetween(34, headY - 5, 39, headY - 5);
  else g.lineBetween(34, headY - 3, 39, headY - 3);
  g.lineStyle(1.4, INK, 1);
  if (a.mouth === 'smile') g.lineBetween(35, headY + 6, 39, headY + 5);
  else if (a.mouth === 'firm') g.lineBetween(35, headY + 6, 39, headY + 6);
  else g.lineBetween(36, headY + 6, 38, headY + 6);
  if (a.marking === 'stripe') g.lineStyle(1.5, 0x9b5f8d, 1).lineBetween(26, headY + 2, 30, headY + 4);
  if (a.marking === 'freckles') g.fillStyle(0x9b6b4f).fillCircle(28, headY + 4, 1).fillCircle(31, headY + 5, 1);
  if (a.marking === 'scar') g.lineStyle(1.4, 0x9b5f5f, 1).lineBetween(39, headY - 3, 36, headY + 6);

  if (a.accessory === 'headband') g.lineStyle(3, 0xd89b4a, 1).lineBetween(23, headY - 5, 41, headY - 5);
  if (a.accessory === 'scarf') {
    g.fillStyle(0x9b5f8d).lineStyle(2, INK, 1).fillRoundedRect(25, shoulderY - 5, 16, 6, 2);
    g.lineStyle(4, 0x9b5f8d, 1).lineBetween(39, shoulderY, 44, shoulderY + 12);
  }
  if (a.accessory === 'earring') g.lineStyle(2, 0xe2c977, 1).strokeCircle(42, headY + 5, 2);
  if (a.accessory === 'necklace') g.lineStyle(1.5, 0xe2c977, 1).lineBetween(27, shoulderY - 2, 33, shoulderY + 6).lineBetween(33, shoulderY + 6, 38, shoulderY - 2);

  if (a.startingWeapon === 'training-blade') {
    line(g, 48, hipY - 5, 55, hipY - 34, 5, 2.5, '#c9c1b2');
    g.lineStyle(3, 0xd89b4a, 1).lineBetween(45, hipY - 10, 51, hipY - 12);
  }
  if (a.startingWeapon === 'acolyte-staff') {
    line(g, 49, hipY + 3, 55, 5, 5, 2.5, '#7b8178');
    g.fillStyle(0x78c6c2).lineStyle(2, INK, 1).fillCircle(55, 5, 4);
  }
  g.generateTexture('player', 64, 64);
  g.destroy();
}

export function createNpcTexture(scene: Phaser.Scene, npc: NPCDefinition): void {
  const key = `npc-${npc.id}`;
  if (scene.textures.exists(key)) return;
  const g = scene.add.graphics();
  line(g, 32, 27, 32, 45, 12, 8, npc.cssColor);
  line(g, 30, 44, 22, 60, 7, 4, '#40566b');
  line(g, 35, 44, 44, 60, 7, 4, '#40566b');
  line(g, 27, 30, 17, 43, 7, 4, '#e7d8b5');
  line(g, 37, 30, 47, 41, 7, 4, '#e7d8b5');
  g.fillStyle(0xe7d8b5).lineStyle(3, INK, 1).fillCircle(32, 15, 10);
  g.fillStyle(0x24232b).fillCircle(32, 10, 9);
  g.fillStyle(0xe7d8b5).fillEllipse(32, 17, 15, 13);
  g.fillStyle(INK).fillCircle(36, 16, 1.4);
  if (npc.id === 'eira') {
    g.fillStyle(0x7b5138).lineStyle(2, INK, 1).fillRoundedRect(41, 34, 12, 15, 2);
    g.lineStyle(2, 0xe7d8b5, 1).lineBetween(43, 38, 51, 38);
  } else if (npc.id === 'kael') {
    g.lineStyle(3, 0xb99b5f, 1).strokeCircle(27, 14, 4).strokeCircle(37, 14, 4).lineBetween(31, 14, 33, 14);
    g.fillStyle(0x4b342b).fillRect(20, 39, 25, 5);
    g.lineStyle(3, 0xc9c1b2, 1).lineBetween(47, 30, 53, 48);
  } else if (npc.id === 'mira') {
    g.fillStyle(0xe7d8b5).lineStyle(2, INK, 1).fillEllipse(32, 8, 22, 9);
    g.fillStyle(0x58734d).fillCircle(45, 39, 5);
    g.lineStyle(2, 0x78c6c2, 1).lineBetween(45, 34, 45, 29);
  } else if (npc.id === 'orren') {
    g.fillStyle(0x40566b, 0.75).lineStyle(2, INK, 1).fillPoints([new Phaser.Math.Vector2(23, 26), new Phaser.Math.Vector2(40, 26), new Phaser.Math.Vector2(48, 59), new Phaser.Math.Vector2(17, 59)], true);
    g.fillStyle(0x7b8178).fillCircle(27, 20, 1).fillCircle(36, 20, 1);
  }
  g.generateTexture(key, 64, 64);
  g.destroy();
}

export function createItemTexture(scene: Phaser.Scene, itemId: string): void {
  const key = `item-${itemId}`;
  if (scene.textures.exists(key)) return;
  const g = scene.add.graphics();
  if (itemId === 'field-note') {
    g.fillStyle(0xe7d8b5).lineStyle(2, INK, 1).fillRoundedRect(7, 4, 18, 24, 2);
    g.lineStyle(1.5, 0x7b8178, 1).lineBetween(11, 10, 21, 10).lineBetween(11, 15, 21, 15).lineBetween(11, 20, 18, 20);
  } else if (itemId === 'silverleaf') {
    g.lineStyle(3, 0x58734d, 1).lineBetween(16, 28, 16, 10);
    g.fillStyle(0x78c6c2).lineStyle(2, INK, 1).fillEllipse(10, 12, 12, 7).fillEllipse(22, 17, 12, 7);
  } else {
    g.fillStyle(0xb99b5f).lineStyle(3, INK, 1).fillCircle(16, 16, 10);
    g.fillStyle(0x172b2a).fillCircle(16, 16, 4);
    for (let i = 0; i < 6; i += 1) {
      const angle = i * Math.PI / 3;
      g.lineStyle(4, 0xb99b5f, 1).lineBetween(16 + Math.cos(angle) * 9, 16 + Math.sin(angle) * 9, 16 + Math.cos(angle) * 14, 16 + Math.sin(angle) * 14);
    }
  }
  g.generateTexture(key, 32, 32);
  g.destroy();
}

export function createEnemyTexture(scene: Phaser.Scene, enemy: EnemyDefinition): void {
  const key = `enemy-${enemy.id}`;
  if (scene.textures.exists(key)) return;
  const g = scene.add.graphics();
  // Six angular legs and a moss shell make the creature readable at gameplay scale.
  for (const side of [-1, 1]) {
    for (let index = 0; index < 3; index += 1) {
      const y = 31 + index * 8;
      line(g, 32 + side * 12, y, 32 + side * (25 + index * 2), y + 12, 6, 3, '#40566b');
    }
  }
  g.fillStyle(0x244a3a).lineStyle(3, INK, 1).fillEllipse(32, 34, 42, 28);
  g.fillStyle(0x58734d).fillEllipse(32, 27, 34, 18);
  g.fillStyle(0x78a55a).fillCircle(22, 22, 6).fillCircle(39, 20, 7).fillCircle(46, 29, 5);
  g.fillStyle(0xe7d8b5).lineStyle(2, INK, 1).fillEllipse(32, 43, 25, 15);
  g.fillStyle(INK).fillCircle(25, 42, 2.5).fillCircle(39, 42, 2.5);
  line(g, 23, 34, 15, 20, 3, 1.5, '#b99b5f');
  line(g, 41, 34, 49, 20, 3, 1.5, '#b99b5f');
  g.fillStyle(0xe2c977).fillCircle(15, 20, 2).fillCircle(49, 20, 2);
  g.generateTexture(key, 64, 64);
  g.destroy();
}

/** Original runtime-drawn artwork; no external or unlicensed asset is assumed. */
export function createRuntimeTextures(scene: Phaser.Scene, appearance: Appearance = createDefaultAppearance()): void {
  if (!scene.textures.exists('player')) createPlayerTexture(scene, appearance);
  if (!scene.textures.exists('particle')) {
    const g = scene.add.graphics();
    g.fillStyle(0xffffff, 1).fillCircle(4, 4, 4);
    g.generateTexture('particle', 8, 8);
    g.destroy();
  }
  for (const itemId of ['field-note', 'silverleaf', 'ancient-scrap']) createItemTexture(scene, itemId);
}
