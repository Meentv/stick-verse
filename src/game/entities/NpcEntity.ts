import Phaser from 'phaser';
import type { NPCDefinition, ScheduleEntry } from '../data/npcs';
import { createNpcTexture } from '../core/TextureFactory';

export class NpcEntity {
  readonly sprite: Phaser.GameObjects.Sprite;
  private readonly label: Phaser.GameObjects.Text;
  private targetX: number;
  private targetY: number;
  activity: string;

  constructor(scene: Phaser.Scene, readonly definition: NPCDefinition, x: number, y: number, activity: string) {
    createNpcTexture(scene, definition);
    this.sprite = scene.add.sprite(x, y, `npc-${definition.id}`).setDepth(15);
    this.sprite.setFlipX(definition.id === 'eira');
    this.label = scene.add.text(x, y - 52, definition.name, {
      color: '#e7d8b5', fontFamily: 'Arial, sans-serif', fontSize: '13px', fontStyle: 'bold',
      backgroundColor: '#101c1bcc', padding: { x: 6, y: 3 },
    }).setOrigin(0.5).setDepth(16);
    this.targetX = x;
    this.targetY = y;
    this.activity = activity;
  }

  followSchedule(scene: Phaser.Scene, entry: ScheduleEntry | { x: number; y: number; activity: string }, reducedMotion: boolean): void {
    this.activity = entry.activity;
    if (entry.x === this.targetX && entry.y === this.targetY) return;
    this.targetX = entry.x;
    this.targetY = entry.y;
    this.sprite.setFlipX(entry.x < this.sprite.x);
    if (reducedMotion) {
      this.sprite.setPosition(entry.x, entry.y);
      return;
    }
    scene.tweens.add({ targets: this.sprite, x: entry.x, y: entry.y, duration: 1400, ease: 'sine.inOut' });
  }

  update(): void {
    this.label.setPosition(this.sprite.x, this.sprite.y - 52);
  }
}
