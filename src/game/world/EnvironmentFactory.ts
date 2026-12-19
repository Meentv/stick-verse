import Phaser from 'phaser';
import type { MapDefinition } from './MapTypes';
import { HAVENWOOD_FAR_ASSET } from './AssetCatalog';

function seeded(seed: number): () => number {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function tree(g: Phaser.GameObjects.Graphics, x: number, y: number, scale: number, leaf: number, trunk = 0x4b342b): void {
  g.fillStyle(trunk, 1).fillRect(x - 4 * scale, y - 42 * scale, 8 * scale, 44 * scale);
  g.fillStyle(leaf, 1);
  g.fillCircle(x, y - 58 * scale, 25 * scale);
  g.fillCircle(x - 20 * scale, y - 43 * scale, 19 * scale);
  g.fillCircle(x + 20 * scale, y - 43 * scale, 19 * scale);
}

function house(g: Phaser.GameObjects.Graphics, x: number, y: number, width: number, height: number, wall: number, roof: number): void {
  g.fillStyle(wall, 1).lineStyle(3, 0x101c1b, 0.65).fillRect(x - width / 2, y - height, width, height);
  g.fillStyle(roof, 1).fillTriangle(x - width / 2 - 14, y - height, x, y - height - 55, x + width / 2 + 14, y - height);
  g.fillStyle(0x4b342b, 1).fillRect(x - 12, y - 42, 24, 42);
  g.fillStyle(0xe2c977, 0.82).fillRect(x - width / 2 + 15, y - height + 20, 20, 20).fillRect(x + width / 2 - 35, y - height + 20, 20, 20);
  g.lineStyle(2, 0x7b8178, 0.7).lineBetween(x - width / 2 + 25, y - height + 20, x - width / 2 + 25, y - height + 40).lineBetween(x + width / 2 - 25, y - height + 20, x + width / 2 - 25, y - height + 40);
}

function background(scene: Phaser.Scene, map: MapDefinition, reducedMotion: boolean): void {
  const random = seeded(map.id.split('').reduce((sum, letter) => sum + letter.charCodeAt(0), 0));
  const far = scene.add.graphics().setScrollFactor(0.15).setDepth(-20);
  const middle = scene.add.graphics().setScrollFactor(0.45).setDepth(-10);
  const near = scene.add.graphics().setDepth(-2);
  const useHavenwoodFar = map.ambient === 'havenwood' && scene.textures.exists(HAVENWOOD_FAR_ASSET.key);
  if (useHavenwoodFar) {
    // The runtime export matches the logical viewport. Keep it camera-fixed behind
    // the existing scrolling village layer; the vector far layer remains fallback.
    scene.add.image(HAVENWOOD_FAR_ASSET.width / 2, HAVENWOOD_FAR_ASSET.height / 2, HAVENWOOD_FAR_ASSET.key)
      .setDisplaySize(HAVENWOOD_FAR_ASSET.width, HAVENWOOD_FAR_ASSET.height)
      .setScrollFactor(0)
      .setDepth(-30);
    far.setVisible(false);
  }

  if (map.ambient === 'havenwood') {
    far.fillStyle(0x83b8d8, 1).fillRect(-200, -100, map.width + 600, 340);
    far.fillStyle(0xe7d8b5, 0.65).fillCircle(1450, 90, 46);
    far.fillStyle(0x6f8f72, 1);
    for (let x = -150; x < map.width + 300; x += 240) far.fillTriangle(x, 390, x + 150, 150 + random() * 80, x + 300, 390);
    middle.fillStyle(0x244a3a, 1).fillRect(-100, 310, map.width + 300, 190);
    for (let x = 20; x < map.width; x += 115) tree(middle, x, 440, 0.8 + random() * 0.45, 0x315d43);
    house(near, 300, 478, 150, 105, 0xc7b68d, 0x7b4c3a);
    house(near, 1110, 478, 190, 120, 0x9b8c72, 0x4b342b);
    house(near, 1390, 478, 155, 110, 0xd5c9a5, 0x58734d);
    house(near, 1600, 478, 130, 92, 0x9b8c72, 0x40566b);
    // Workshop gear, healing garden and village well are functional-location landmarks.
    near.lineStyle(6, 0xb99b5f, 1).strokeCircle(1110, 340, 28).strokeCircle(1110, 340, 12);
    for (let i = 0; i < 8; i += 1) {
      const angle = i * Math.PI / 4;
      near.lineBetween(1110 + Math.cos(angle) * 25, 340 + Math.sin(angle) * 25, 1110 + Math.cos(angle) * 36, 340 + Math.sin(angle) * 36);
    }
    near.fillStyle(0x58734d, 1);
    for (let x = 1300; x < 1480; x += 22) near.fillEllipse(x, 455 - random() * 18, 15, 8);
    near.fillStyle(0x7b8178, 1).lineStyle(3, 0x101c1b, 0.6).fillEllipse(790, 458, 74, 28).fillRect(753, 410, 74, 48).fillEllipse(790, 410, 74, 28);
    near.fillStyle(0x78c6c2, 0.65).fillEllipse(790, 410, 54, 17);
    near.lineStyle(4, 0x4b342b, 1).lineBetween(745, 405, 745, 350).lineBetween(835, 405, 835, 350).lineBetween(745, 350, 835, 350);
  } else if (map.ambient === 'forest') {
    far.fillStyle(0x17283d, 1).fillRect(-200, -100, map.width + 600, 440);
    far.fillStyle(0x78c6c2, 0.35).fillCircle(1700, 85, 40);
    far.fillStyle(0x244a3a, 0.8);
    for (let x = -100; x < map.width + 200; x += 170) far.fillTriangle(x, 430, x + 100, 110 + random() * 130, x + 200, 430);
    middle.fillStyle(0x1d3d31, 1).fillRect(-100, 280, map.width + 300, 220);
    for (let x = 0; x < map.width; x += 105) tree(middle, x, 470, 1 + random() * 0.7, 0x244a3a);
    for (let x = 40; x < map.width; x += 190) tree(near, x, 490, 0.8 + random() * 0.5, 0x58734d);
    near.fillStyle(0x78c6c2, 0.07).fillRect(0, 250, map.width, 90).fillRect(0, 370, map.width, 55);
    if (!reducedMotion) {
      for (let i = 0; i < 18; i += 1) {
        const mote = scene.add.circle(100 + random() * (map.width - 200), 180 + random() * 250, 2, 0x78c6c2, 0.65).setDepth(2);
        scene.tweens.add({ targets: mote, y: mote.y - 25, x: mote.x + 18, duration: 1800 + random() * 1800, yoyo: true, repeat: -1, ease: 'sine.inout' });
      }
    }
  } else if (map.ambient === 'watchtower') {
    far.fillStyle(0x40566b, 1).fillRect(-200, -100, map.width + 600, 440);
    far.fillStyle(0x7b8178, 0.35);
    for (let x = -100; x < map.width + 200; x += 260) far.fillTriangle(x, 400, x + 130, 160 + random() * 90, x + 260, 400);
    middle.fillStyle(0x4b4f52, 1).fillRect(1040, 70, 260, 410);
    middle.fillStyle(0x7b8178, 1).fillRect(1010, 55, 320, 35);
    for (let x = 1010; x < 1330; x += 55) middle.fillRect(x, 25, 32, 35);
    middle.fillStyle(0x17283d, 1).fillRoundedRect(1140, 160, 70, 115, 30);
    near.fillStyle(0x7b8178, 1);
    for (let x = 80; x < map.width; x += 170) near.fillRect(x, 430 + random() * 25, 90, 50);
    near.lineStyle(4, 0xb99b5f, 0.6).strokeCircle(1370, 385, 42).strokeCircle(1370, 385, 25);
    near.lineStyle(2, 0x78c6c2, 0.55).lineBetween(1335, 385, 1405, 385).lineBetween(1370, 350, 1370, 420);
  } else if (map.ambient === 'shrine') {
    far.fillStyle(0x101f2d, 1).fillRect(-200, -100, map.width + 600, 440);
    far.fillStyle(0x78c6c2, 0.18).fillCircle(1450, 150, 115).fillCircle(1450, 150, 78);
    middle.fillStyle(0x294240, 1).fillRect(-100, 300, map.width + 300, 200);
    for (let x = 120; x < map.width; x += 310) {
      middle.fillStyle(0x596d68, 1).fillRect(x, 210, 34, 270).fillRect(x - 14, 200, 62, 20);
      middle.lineStyle(2, 0x78c6c2, 0.35).strokeCircle(x + 17, 265, 24);
    }
    near.lineStyle(3, 0x78c6c2, 0.35).strokeCircle(330, 410, 58).strokeCircle(1450, 410, 74).strokeCircle(1700, 410, 52);
  } else if (map.ambient === 'roots') {
    far.fillStyle(0x111b1d, 1).fillRect(-200, -100, map.width + 600, 440);
    middle.fillStyle(0x24332b, 1).fillRect(-100, 260, map.width + 300, 240);
    for (let x = 30; x < map.width; x += 150) {
      const bend = 35 + random() * 70;
      middle.lineStyle(12, 0x3f3428, 0.9).lineBetween(x, 0, x + bend, 260).lineBetween(x + bend, 260, x - 20, 480);
      middle.lineStyle(4, 0x58734d, 0.55).lineBetween(x + 4, 0, x + bend + 4, 260).lineBetween(x + bend + 4, 260, x - 16, 480);
    }
    near.fillStyle(0x78c6c2, 0.08).fillEllipse(1120, 400, 420, 90);
  } else {
    far.fillStyle(0x1c2428, 1).fillRect(-200, -100, map.width + 600, 440);
    far.fillStyle(0xd89b4a, 0.12).fillCircle(1040, 160, 130);
    middle.fillStyle(0x343d35, 1).fillRect(-100, 290, map.width + 300, 210);
    middle.lineStyle(22, 0x4b4432, 1).strokeCircle(980, 410, 190);
    middle.lineStyle(5, 0x78c6c2, 0.25).strokeCircle(980, 410, 150);
    for (let x = 80; x < map.width; x += 180) near.lineStyle(7, 0x4b342b, 0.8).lineBetween(x, 480, x + 45, 410).lineBetween(x + 45, 410, x + 80, 480);
  }
}

/** Builds layered original scenery and real static collision rectangles. */
export function buildEnvironment(scene: Phaser.Scene, map: MapDefinition, reducedMotion: boolean): Phaser.GameObjects.Rectangle[] {
  background(scene, map, reducedMotion);
  return map.platforms.map((definition) => {
    const rectangle = scene.add.rectangle(definition.x, definition.y, definition.width, definition.height, definition.color ?? 0x58734d)
      .setStrokeStyle(3, 0xe7d8b5, 0.22)
      .setDepth(0);
    rectangle.setData('oneWay', definition.height <= 24 && definition.y < 480);
    scene.physics.add.existing(rectangle, true);
    (rectangle.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject();
    const top = scene.add.rectangle(definition.x, definition.y - definition.height / 2 - 2, definition.width, 5, map.ambient === 'forest' ? 0x58a66b : 0x78a55a).setDepth(1);
    if (!reducedMotion && definition.width < 300) {
      scene.tweens.add({ targets: top, alpha: 0.72, duration: 1400, yoyo: true, repeat: -1 });
    }
    return rectangle;
  });
}
