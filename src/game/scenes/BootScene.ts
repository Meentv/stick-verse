import Phaser from 'phaser';
import type { GameBridge } from '../core/GameBridge';
import { createRuntimeTextures } from '../core/TextureFactory';
import type { Appearance } from '../state/GameState';

export class BootScene extends Phaser.Scene {
  constructor(private readonly bridge: GameBridge, private readonly targetScene = 'TestChamber', private readonly appearance?: Appearance) {
    super('Boot');
  }

  create(): void {
    this.bridge.update({ status: 'loading', scene: 'Boot', message: 'Preparing original runtime artwork…' });
    createRuntimeTextures(this, this.appearance);
    this.scene.start(this.targetScene);
  }
}
