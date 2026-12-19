import Phaser from 'phaser';
import type { ActionInput } from '../input/ActionInput';

export const PLAYER_SPEED = 250;
export const PLAYER_JUMP_SPEED = 500;

/** Real Arcade Physics player controller. Persistent progression is owned elsewhere. */
export class Player {
  readonly sprite: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.sprite = scene.physics.add.sprite(x, y, 'player');
    this.sprite.setCollideWorldBounds(true);
    // Gravity is owned by the Arcade world; applying it again here doubles the jump arc.
    this.sprite.setBodySize(28, 56, true);
    this.sprite.setDepth(20);
  }

  get grounded(): boolean {
    const body = this.sprite.body;
    return body.blocked.down || body.touching.down;
  }

  update(input: ActionInput): boolean {
    const direction = Number(input.isDown('right')) - Number(input.isDown('left'));
    this.sprite.setVelocityX(direction * PLAYER_SPEED);
    if (direction !== 0) this.sprite.setFlipX(direction < 0);

    if (input.consumePress('jump') && this.grounded) {
      this.sprite.setVelocityY(-PLAYER_JUMP_SPEED);
      return true;
    }
    return false;
  }

  get position(): { x: number; y: number; grounded: boolean } {
    return {
      x: Math.round(this.sprite.x),
      y: Math.round(this.sprite.y),
      grounded: this.grounded,
    };
  }
}
