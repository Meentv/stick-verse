import Phaser from 'phaser';
import type { EnemyDefinition } from '../combat/CombatSystem';
import { createEnemyTexture } from '../core/TextureFactory';

export type EnemyState = 'idle' | 'chase' | 'telegraph' | 'recover' | 'dead';

/** A small readable arcade enemy controller; persistent rewards stay in CombatSystem. */
export class EnemyEntity {
  readonly sprite: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  health: number;
  state: EnemyState = 'idle';
  private readonly label: Phaser.GameObjects.Text;
  private readonly healthBar: Phaser.GameObjects.Graphics;
  private cooldownRemainingMs = 0;
  private telegraphMsRemaining = 0;
  private hitFlashMsRemaining = 0;

  constructor(scene: Phaser.Scene, readonly definition: EnemyDefinition) {
    createEnemyTexture(scene, definition);
    this.health = definition.health;
    this.sprite = scene.physics.add.sprite(definition.x, definition.y, `enemy-${definition.id}`);
    this.sprite.setCollideWorldBounds(true);
    this.sprite.setBodySize(38, 34, true);
    this.sprite.setDepth(18);
    this.label = scene.add.text(definition.x, definition.y - 60, '', {
      color: '#e7d8b5', fontFamily: 'Arial, sans-serif', fontSize: '12px', fontStyle: 'bold',
      backgroundColor: '#101c1bcc', padding: { x: 5, y: 3 },
    }).setOrigin(0.5).setDepth(32);
    this.healthBar = scene.add.graphics().setDepth(31);
    this.updateVisuals();
  }

  get telegraphRemainingMs(): number {
    return this.state === 'telegraph' ? Math.ceil(this.telegraphMsRemaining) : 0;
  }

  /** Delta timers advance only while the scene is active, so modals cannot fast-forward attacks. */
  update(delta: number, player: { x: number; y: number }, onAttack: () => void): void {
    if (this.state === 'dead') return;
    const step = Math.max(0, delta);
    this.cooldownRemainingMs = Math.max(0, this.cooldownRemainingMs - step);
    this.hitFlashMsRemaining = Math.max(0, this.hitFlashMsRemaining - step);
    const dx = player.x - this.sprite.x;
    const dy = player.y - this.sprite.y;
    const horizontalDistance = Math.abs(dx);
    const verticalDistance = Math.abs(dy);
    const direction = dx < 0 ? -1 : 1;
    this.sprite.setFlipX(direction < 0);

    if (this.state === 'telegraph') {
      this.sprite.setVelocityX(0);
      this.telegraphMsRemaining = Math.max(0, this.telegraphMsRemaining - step);
      if (this.telegraphMsRemaining === 0) {
        this.state = 'recover';
        this.cooldownRemainingMs = this.definition.attackCooldownMs;
        if (horizontalDistance <= this.definition.attackRange + 22 && verticalDistance < 80) onAttack();
      }
    } else if (this.state === 'recover') {
      this.sprite.setVelocityX(0);
      if (this.cooldownRemainingMs === 0) this.state = 'idle';
    } else if (horizontalDistance <= this.definition.aggroRange && verticalDistance < 100) {
      if (horizontalDistance <= this.definition.attackRange && this.cooldownRemainingMs === 0) {
        this.state = 'telegraph';
        this.telegraphMsRemaining = this.definition.telegraphMs;
        this.sprite.setVelocityX(0);
      } else {
        this.state = 'chase';
        this.sprite.setVelocityX(horizontalDistance > this.definition.attackRange * 0.75 ? direction * this.definition.speed : 0);
      }
    } else {
      this.state = 'idle';
      this.sprite.setVelocityX(0);
    }
    this.updateVisuals();
  }

  takeDamage(amount: number, direction: number): boolean {
    if (this.state === 'dead') return false;
    this.health = Math.max(0, this.health - Math.max(1, Math.round(amount)));
    this.hitFlashMsRemaining = 140;
    this.sprite.setVelocityX(direction * 150);
    if (this.health <= 0) {
      this.state = 'dead';
      this.sprite.setVelocity(0, 0);
      return true;
    }
    return false;
  }

  destroy(): void {
    this.label.destroy();
    this.healthBar.destroy();
    this.sprite.destroy();
  }

  private updateVisuals(): void {
    if (!this.sprite.active) return;
    if (this.hitFlashMsRemaining > 0) this.sprite.setTint(0xffb4a8);
    else this.sprite.clearTint();
    const stateMark = this.state === 'telegraph' ? '!' : this.state === 'recover' ? '…' : this.state === 'chase' ? '•' : '';
    this.label.setText(`${this.definition.name} ${stateMark}`.trim());
    this.label.setPosition(this.sprite.x, this.sprite.y - 60);
    this.healthBar.clear();
    this.healthBar.fillStyle(0x101c1b, 0.9).fillRect(this.sprite.x - 31, this.sprite.y - 43, 62, 7);
    this.healthBar.fillStyle(0xd89b4a, 1).fillRect(this.sprite.x - 29, this.sprite.y - 41, 58 * (this.health / this.definition.health), 3);
  }
}
