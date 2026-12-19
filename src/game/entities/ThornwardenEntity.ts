import Phaser from 'phaser';
import type { BossDefinition } from '../data/bosses';
import { thornwardenAttack, thornwardenDamageTaken, thornwardenPhase } from '../boss/ThornwardenSystem';
import type { ThornwardenAttack, ThornwardenPhase } from '../boss/ThornwardenSystem';

export type ThornwardenState = 'dormant' | 'idle' | 'chase' | 'telegraph' | 'recover' | 'dead';
export type PulseResult = 'ignored' | 'damaged' | 'interrupted' | 'resistant';

function createThornwardenTexture(scene: Phaser.Scene): void {
  const key = 'enemy-thornwarden';
  if (scene.textures.exists(key)) return;
  const g = scene.add.graphics();
  const ink = 0x101c1b;
  // A tall root-bound guardian with a broken crown, not a recolored moss-skitter.
  for (const side of [-1, 1]) {
    g.lineStyle(9, ink, 1).lineBetween(48 + side * 15, 57, 48 + side * 30, 88);
    g.lineStyle(5, 0x4b342b, 1).lineBetween(48 + side * 15, 57, 48 + side * 30, 88);
    g.lineStyle(8, ink, 1).lineBetween(48 + side * 18, 40, 48 + side * 39, 59);
    g.lineStyle(4, 0x58734d, 1).lineBetween(48 + side * 18, 40, 48 + side * 39, 59);
  }
  g.fillStyle(0x244a3a).lineStyle(4, ink, 1).fillRoundedRect(27, 25, 42, 45, 12);
  g.fillStyle(0x58734d).fillEllipse(48, 30, 40, 25);
  g.fillStyle(0xe7d8b5).lineStyle(3, ink, 1).fillEllipse(48, 25, 25, 22);
  g.fillStyle(ink).fillCircle(42, 24, 2.5).fillCircle(54, 24, 2.5);
  g.lineStyle(2, ink, 1).lineBetween(43, 33, 53, 33);
  g.lineStyle(5, 0xb99b5f, 1);
  g.lineBetween(30, 13, 36, 2).lineBetween(36, 2, 43, 12).lineBetween(53, 12, 61, 1).lineBetween(61, 1, 66, 14);
  g.lineStyle(3, 0x78c6c2, 1).lineBetween(48, 39, 48, 61).lineBetween(36, 48, 60, 48);
  g.generateTexture(key, 96, 96);
  g.destroy();
}

/** Dedicated multi-phase boss controller; the basic EnemyEntity remains unchanged. */
export class ThornwardenEntity {
  readonly sprite: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  health: number;
  state: ThornwardenState = 'dormant';
  phase: ThornwardenPhase = 1;
  private readonly label: Phaser.GameObjects.Text;
  private readonly healthBar: Phaser.GameObjects.Graphics;
  private cooldownRemainingMs = 0;
  private telegraphMsRemaining = 0;
  private hitFlashMsRemaining = 0;
  private pulseResistanceMs = 0;
  private attackIndex = 0;
  private currentAttack: ThornwardenAttack = thornwardenAttack(1, 0);
  private changedPhase: ThornwardenPhase | null = null;

  constructor(scene: Phaser.Scene, readonly definition: BossDefinition) {
    createThornwardenTexture(scene);
    this.health = definition.health;
    this.sprite = scene.physics.add.sprite(definition.x, definition.y, 'enemy-thornwarden');
    this.sprite.setCollideWorldBounds(true);
    this.sprite.setBodySize(54, 70, true);
    this.sprite.setDepth(19);
    this.label = scene.add.text(definition.x, definition.y - 82, '', {
      color: '#e7d8b5', fontFamily: 'Arial, sans-serif', fontSize: '13px', fontStyle: 'bold',
      backgroundColor: '#101c1bdd', padding: { x: 7, y: 4 },
    }).setOrigin(0.5).setDepth(34);
    this.healthBar = scene.add.graphics().setDepth(33);
    this.updateVisuals();
  }

  get telegraphRemainingMs(): number {
    return this.state === 'telegraph' ? Math.ceil(this.telegraphMsRemaining) : 0;
  }

  get attackName(): string {
    return this.state === 'telegraph' ? this.currentAttack.name : '';
  }

  awaken(): void {
    if (this.state !== 'dormant') return;
    this.state = 'idle';
    this.cooldownRemainingMs = 650;
  }

  consumePhaseChange(): ThornwardenPhase | null {
    const phase = this.changedPhase;
    this.changedPhase = null;
    return phase;
  }

  update(delta: number, player: { x: number; y: number }, onAttack: (damage: number, attackName: string) => void): void {
    if (this.state === 'dead' || this.state === 'dormant') return;
    const step = Math.max(0, delta);
    this.cooldownRemainingMs = Math.max(0, this.cooldownRemainingMs - step);
    this.hitFlashMsRemaining = Math.max(0, this.hitFlashMsRemaining - step);
    this.pulseResistanceMs = Math.max(0, this.pulseResistanceMs - step);
    const nextPhase = thornwardenPhase(this.health, this.definition.health);
    if (nextPhase !== this.phase) {
      this.phase = nextPhase;
      this.changedPhase = nextPhase;
      this.state = 'recover';
      this.cooldownRemainingMs = 1250;
      this.telegraphMsRemaining = 0;
      this.attackIndex = 0;
    }

    const dx = player.x - this.sprite.x;
    const dy = player.y - this.sprite.y;
    const distance = Math.abs(dx);
    const direction = dx < 0 ? -1 : 1;
    this.sprite.setFlipX(direction < 0);
    this.currentAttack = thornwardenAttack(this.phase, this.attackIndex);

    if (this.state === 'telegraph') {
      this.sprite.setVelocityX(0);
      this.telegraphMsRemaining = Math.max(0, this.telegraphMsRemaining - step);
      if (this.telegraphMsRemaining === 0) {
        this.state = 'recover';
        this.cooldownRemainingMs = this.currentAttack.cooldownMs;
        this.attackIndex += 1;
        if (distance <= this.currentAttack.range + 22 && Math.abs(dy) < 110) onAttack(this.currentAttack.damage, this.currentAttack.name);
      }
    } else if (this.state === 'recover') {
      this.sprite.setVelocityX(0);
      if (this.cooldownRemainingMs === 0) this.state = 'idle';
    } else if (distance <= this.definition.aggroRange && Math.abs(dy) < 140) {
      if (this.cooldownRemainingMs === 0 && distance <= this.currentAttack.range) {
        this.state = 'telegraph';
        this.telegraphMsRemaining = this.currentAttack.telegraphMs;
        this.sprite.setVelocityX(0);
      } else {
        this.state = 'chase';
        this.sprite.setVelocityX(distance > 82 ? direction * this.definition.speed : 0);
      }
    } else {
      this.state = 'idle';
      this.sprite.setVelocityX(0);
    }
    this.updateVisuals();
  }

  takeDamage(amount: number, direction: number): boolean {
    if (this.state === 'dead' || this.state === 'dormant') return false;
    const dealt = thornwardenDamageTaken(amount, this.state === 'recover');
    this.health = Math.max(0, this.health - dealt);
    this.hitFlashMsRemaining = 150;
    this.sprite.setVelocityX(direction * 65);
    if (this.health <= 0) {
      this.state = 'dead';
      this.sprite.setVelocity(0, 0);
      this.updateVisuals();
      return true;
    }
    return false;
  }

  takePulse(amount: number, direction: number): PulseResult {
    if (this.state === 'dead' || this.state === 'dormant') return 'ignored';
    if (this.state === 'telegraph' && this.pulseResistanceMs === 0) {
      const defeated = this.takeDamage(amount, direction);
      if (!defeated) {
        this.state = 'recover';
        this.cooldownRemainingMs = 850;
        this.telegraphMsRemaining = 0;
        this.pulseResistanceMs = 2600;
      }
      return 'interrupted';
    }
    if (this.pulseResistanceMs > 0) return 'resistant';
    this.takeDamage(amount, direction);
    return 'damaged';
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
    const mark = this.state === 'telegraph' ? `! ${this.currentAttack.name}` : this.state === 'recover' ? '… opening' : this.state === 'dormant' ? '◇ disturbed' : '';
    this.label.setText(`Thornwarden · Phase ${this.phase} ${mark}`.trim());
    this.label.setPosition(this.sprite.x, this.sprite.y - 82);
    this.healthBar.clear();
    this.healthBar.fillStyle(0x101c1b, 0.92).fillRect(this.sprite.x - 48, this.sprite.y - 61, 96, 8);
    this.healthBar.fillStyle(this.phase === 3 ? 0xd86f5f : 0xd89b4a, 1).fillRect(this.sprite.x - 46, this.sprite.y - 59, 92 * (this.health / this.definition.health), 4);
  }
}
