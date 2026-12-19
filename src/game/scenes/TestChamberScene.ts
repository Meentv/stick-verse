import Phaser from 'phaser';
import type { GameBridge } from '../core/GameBridge';
import type { ActionInput } from '../input/ActionInput';
import { Player } from '../entities/Player';

const WORLD_WIDTH = 1600;
const WORLD_HEIGHT = 540;

/** A0 graybox only: proves physics and input before game content is built. */
export class TestChamberScene extends Phaser.Scene {
  private player!: Player;
  private lastSnapshot = 0;

  constructor(
    private readonly bridge: GameBridge,
    private readonly actionInput: ActionInput,
    private readonly spawn = { x: 160, y: 400 },
  ) {
    super('TestChamber');
  }

  create(): void {
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.cameras.main.setBackgroundColor('#101c1b');

    const backdrop = this.add.graphics();
    backdrop.fillStyle(0x172b2a, 1);
    backdrop.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    backdrop.fillStyle(0x244a3a, 0.65);
    for (let x = -100; x < WORLD_WIDTH + 200; x += 260) {
      backdrop.fillTriangle(x, 410, x + 130, 170, x + 260, 410);
    }
    backdrop.fillStyle(0x58734d, 0.35);
    backdrop.fillRect(0, 410, WORLD_WIDTH, 70);

    const platforms: Phaser.GameObjects.Rectangle[] = [];
    const platform = (x: number, y: number, width: number, height: number, color = 0x58734d): void => {
      const rectangle = this.add.rectangle(x, y, width, height, color)
        .setStrokeStyle(3, 0xe7d8b5, 0.35);
      this.physics.add.existing(rectangle, true);
      const body = rectangle.body as Phaser.Physics.Arcade.StaticBody;
      body.updateFromGameObject();
      platforms.push(rectangle);
    };

    platform(WORLD_WIDTH / 2, 500, WORLD_WIDTH, 40);
    platform(16, 270, 32, 540, 0x7b8178);
    platform(WORLD_WIDTH - 16, 270, 32, 540, 0x7b8178);
    platform(510, 398, 230, 24, 0x7b8178);
    platform(940, 326, 210, 24, 0x7b8178);
    platform(1290, 410, 180, 24, 0x7b8178);

    this.player = new Player(this, this.spawn.x, this.spawn.y);
    this.physics.add.collider(this.player.sprite, platforms);
    this.cameras.main.startFollow(this.player.sprite, true, 0.12, 0.12);
    this.cameras.main.setDeadzone(180, 100);

    this.add.text(70, 58, 'STICKVERSE — A0 FOUNDATION SPIKE', {
      color: '#e7d8b5', fontFamily: 'Georgia, serif', fontSize: '26px', fontStyle: 'bold',
    }).setScrollFactor(0).setDepth(50);
    this.add.text(70, 96, 'GRAYBOX PROTOTYPE • NOT FINAL GAME CONTENT', {
      color: '#78c6c2', fontFamily: 'Arial, sans-serif', fontSize: '14px',
    }).setScrollFactor(0).setDepth(50);
    this.add.text(70, 130, 'Move: A/D or arrows   Jump: Space', {
      color: '#e7d8b5', fontFamily: 'Arial, sans-serif', fontSize: '16px',
    }).setScrollFactor(0).setDepth(50);

    this.actionInput.attach();
    this.bridge.update({ status: 'ready', scene: 'TestChamber', message: 'Foundation scene ready' });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.actionInput.detach());
  }

  update(time: number): void {
    this.player.update(this.actionInput);
    this.actionInput.clearPresses();
    if (time - this.lastSnapshot > 80) {
      this.lastSnapshot = time;
      this.bridge.updatePlayer(this.player.position);
    }
  }
}
