import Phaser from 'phaser';
import { GameBridge } from './GameBridge';
import { ActionInput } from '../input/ActionInput';
import { BootScene } from '../scenes/BootScene';
import { TestChamberScene } from '../scenes/TestChamberScene';
import { AdventureScene } from '../scenes/AdventureScene';
import type { GameSession } from '../state/GameSession';
import { MAP_CATALOG } from '../data/maps';

/** Owns the Phaser instance and its input/scene lifecycle. */
export class GameRuntime {
  readonly game: Phaser.Game;
  readonly input: ActionInput;

  constructor(parent: HTMLElement, readonly bridge: GameBridge, spawn = { x: 160, y: 400 }, session?: GameSession) {
    this.input = new ActionInput(window);
    const state = session?.getSnapshot().state;
    const adventure = Boolean(session && state && MAP_CATALOG[state.player.location.mapId]);
    const initialMap = state ? MAP_CATALOG[state.player.location.mapId] : undefined;
    bridge.update({
      status: 'loading', scene: 'Boot', message: 'Preparing Aetherion…',
      player: { x: spawn.x, y: spawn.y, grounded: false },
      location: initialMap ? { mapId: initialMap.id, name: initialMap.name, region: initialMap.region } : { mapId: 'test-chamber', name: 'Foundation Test Chamber', region: 'Prototype' },
      prompt: null, interactionId: null, dialogue: null, menu: 'none', notification: null, enemies: [],
    });
    this.game = new Phaser.Game({
      type: Phaser.AUTO,
      parent,
      width: 960,
      height: 540,
      backgroundColor: '#101c1b',
      banner: false,
      autoFocus: true,
      render: { antialias: true, roundPixels: false },
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: 960,
        height: 540,
      },
      physics: {
        default: 'arcade',
        arcade: { gravity: { x: 0, y: 1150 }, debug: false },
      },
      callbacks: {
        postBoot: (game) => {
          game.canvas.dataset.testid = 'game-canvas';
          game.canvas.dataset.engineVersion = Phaser.VERSION;
          game.canvas.dataset.renderer = game.renderer instanceof Phaser.Renderer.WebGL.WebGLRenderer ? 'webgl' : 'canvas';
          game.canvas.setAttribute('aria-label', 'STICKVERSE game view');
        },
      },
      scene: [
        new BootScene(bridge, adventure ? 'Adventure' : 'TestChamber', state?.player.appearance),
        new TestChamberScene(bridge, this.input, spawn),
        ...(session ? [new AdventureScene(bridge, this.input, session)] : []),
      ],
    });
  }

  destroy(): void {
    this.input.detach();
    this.game.destroy(true);
  }
}
