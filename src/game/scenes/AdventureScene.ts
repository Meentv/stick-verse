import Phaser from 'phaser';
import type { GameBridge } from '../core/GameBridge';
import type { GameCommand } from '../core/RuntimeTypes';
import { createRuntimeTextures } from '../core/TextureFactory';
import type { ActionInput } from '../input/ActionInput';
import { Player } from '../entities/Player';
import { NpcEntity } from '../entities/NpcEntity';
import { EnemyEntity } from '../entities/EnemyEntity';
import { ThornwardenEntity } from '../entities/ThornwardenEntity';
import { NPC_CATALOG, npcPositionAtTime } from '../data/npcs';
import { ENEMY_CATALOG } from '../data/enemies';
import { BOSS_CATALOG } from '../data/bosses';
import { applyEnemyDefeat, damagePlayer, defeatFlag, playerAttackDamage } from '../combat/CombatSystem';
import { getMap, MAP_CATALOG } from '../data/maps';
import { QUEST_CATALOG } from '../data/quests';
import { DialogueController } from '../dialogue/DialogueController';
import { addJournalOnce, grantExperience, progressObjective } from '../quests/QuestSystem';
import { awakenSignature, hasVeyraPulse, regenerateVeyra, spendVeyraPulse, VEYRA_PULSE_COOLDOWN_MS, VEYRA_PULSE_DAMAGE, VEYRA_PULSE_RADIUS, VEYRA_REGEN_DELAY_MS } from '../veyra/VeyraSystem';
import type { GameSession } from '../state/GameSession';
import type { GameState } from '../state/GameState';
import { buildEnvironment } from '../world/EnvironmentFactory';
import { HAVENWOOD_RUNTIME_ASSETS } from '../world/AssetCatalog';
import { findNearestInteraction } from '../world/InteractionSystem';
import type { InteractionTarget } from '../world/InteractionSystem';

/** The playable data-driven adventure scene. Persistent state is never duplicated here. */
export class AdventureScene extends Phaser.Scene {
  private player!: Player;
  private map = getMap('havenwood');
  private platforms: Phaser.GameObjects.Rectangle[] = [];
  private npcs = new Map<string, NpcEntity>();
  private enemies = new Map<string, EnemyEntity>();
  private boss: ThornwardenEntity | null = null;
  private collectibles = new Map<string, Phaser.GameObjects.Sprite>();
  private sealMarkers = new Map<string, Phaser.GameObjects.Text>();
  private trialMarkers = new Map<string, { ring: Phaser.GameObjects.Graphics; label: Phaser.GameObjects.Text }>();
  private dialogue!: DialogueController;
  private unsubscribeCommands: (() => void) | null = null;
  private currentTarget: InteractionTarget | null = null;
  private lastPrompt: string | null = null;
  private lastTargetId: string | null = null;
  private lastSnapshot = 0;
  private lastBridgeSnapshot = 0;
  private lastSchedule = 0;
  private modal: 'dialogue' | 'menu' | null = null;
  private reducedMotion = false;
  private screenEffects = true;
  private transitioning = false;
  private cleanedUp = false;
  private nextPlayerAttackInMs = 0;
  private playerDodgeRemainingMs = 0;
  private playerDodgeCooldownMs = 0;
  private playerDodgeDirection = 1;
  private pulseCooldownRemainingMs = 0;
  private sincePulseMs = VEYRA_REGEN_DELAY_MS;
  private veyraSyncAccumulatorMs = 0;
  private pendingRespawn = false;

  constructor(
    private readonly bridge: GameBridge,
    private readonly actionInput: ActionInput,
    private readonly session: GameSession,
  ) {
    super('Adventure');
  }

  preload(): void {
    const mapId = this.session.getSnapshot().state?.player.location.mapId;
    if (mapId !== 'havenwood') return;
    for (const asset of HAVENWOOD_RUNTIME_ASSETS) {
      if (!this.textures.exists(asset.key)) this.load.image(asset.key, asset.url);
    }
  }

  create(): void {
    const state = this.session.getSnapshot().state;
    if (!state) {
      this.bridge.update({ status: 'error', message: 'No journey is loaded.' });
      return;
    }
    this.transitioning = false;
    this.cleanedUp = false;
    this.modal = null;
    this.currentTarget = null;
    this.lastPrompt = null;
    this.lastTargetId = null;
    this.lastSnapshot = 0;
    this.lastBridgeSnapshot = 0;
    this.lastSchedule = 0;
    this.npcs.clear();
    this.enemies.clear();
    this.collectibles.clear();
    this.sealMarkers.clear();
    this.trialMarkers.clear();
    this.boss = null;
    this.nextPlayerAttackInMs = 0;
    this.playerDodgeRemainingMs = 0;
    this.playerDodgeCooldownMs = 0;
    this.pulseCooldownRemainingMs = 0;
    this.sincePulseMs = VEYRA_REGEN_DELAY_MS;
    this.veyraSyncAccumulatorMs = 0;
    this.pendingRespawn = false;
    this.reducedMotion = state.settings.reducedMotion;
    this.screenEffects = state.settings.screenEffects;
    this.map = MAP_CATALOG[state.player.location.mapId] ?? getMap('havenwood');
    createRuntimeTextures(this, state.player.appearance);
    this.physics.world.setBounds(0, 0, this.map.width, this.map.height);
    this.physics.world.resume();
    this.cameras.main.setBounds(0, 0, this.map.width, this.map.height);
    this.cameras.main.setBackgroundColor('#101c1b');
    this.platforms = buildEnvironment(this, this.map, this.reducedMotion || !this.screenEffects);

    const saved = state.player.location;
    const spawn = saved.mapId === this.map.id ? saved : (this.map.spawns.default ?? { x: 160, y: 400 });
    this.player = new Player(this, spawn.x, spawn.y);
    this.physics.add.collider(this.player.sprite, this.platforms, undefined, (playerObject, platformObject) => {
      const platform = platformObject as Phaser.GameObjects.Rectangle;
      if (platform.getData('oneWay') !== true) return true;
      const playerBody = (playerObject as Phaser.Types.Physics.Arcade.SpriteWithDynamicBody).body;
      const platformBody = platform.body as Phaser.Physics.Arcade.StaticBody;
      const crossingTolerance = Math.max(8, Math.abs(playerBody.velocity.y) * 0.12);
      return playerBody.velocity.y >= 0 && playerBody.prev.y + playerBody.height <= platformBody.y + crossingTolerance;
    });
    this.cameras.main.startFollow(this.player.sprite, true, 0.12, 0.12);
    this.cameras.main.setDeadzone(180, 100);
    this.spawnEnemies(state);
    this.spawnBoss(state);

    for (const npcId of this.map.npcIds) {
      const definition = NPC_CATALOG[npcId];
      if (!definition) continue;
      const schedule = npcPositionAtTime(definition, state.world.timeMinutes, { x: 300, y: 452 });
      const npc = new NpcEntity(this, definition, schedule.x, schedule.y, schedule.activity);
      this.npcs.set(npcId, npc);
    }
    for (const item of this.map.collectibles) {
      if (state.world.flags[`collected:${this.map.id}:${item.id}`] === true) continue;
      const sprite = this.add.sprite(item.x, item.y, `item-${item.itemId}`).setDepth(12);
      sprite.setData('itemId', item.id);
      this.collectibles.set(item.id, sprite);
      if (!this.reducedMotion && this.screenEffects) {
        this.tweens.add({ targets: sprite, y: item.y - 7, duration: 1100, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      }
    }
    for (const mechanism of this.map.mechanisms) {
      const marker = this.add.text(mechanism.x, mechanism.y - 62, '◇', { color: '#78c6c2', fontSize: '32px' }).setOrigin(0.5).setDepth(11);
      if (!this.reducedMotion && this.screenEffects && state.world.flags[mechanism.flag] !== true) {
        this.tweens.add({ targets: marker, alpha: 0.35, duration: 900, yoyo: true, repeat: -1 });
      }
    }
    for (const seal of this.map.resonanceSeals ?? []) {
      if (state.world.flags[seal.flag] === true) continue;
      const marker = this.add.text(seal.x, seal.y - 54, '◎', { color: '#78c6c2', fontSize: '30px' }).setOrigin(0.5).setDepth(12);
      this.sealMarkers.set(seal.id, marker);
    }
    for (const trial of this.map.trials ?? []) {
      if (state.world.flags[trial.flag] === true) continue;
      const ring = this.add.graphics().setDepth(4);
      ring.lineStyle(3, 0x78c6c2, 0.65).strokeCircle(trial.x, trial.y - 24, 54);
      const label = this.add.text(trial.x, trial.y - 104, trial.instruction, { color: '#e7d8b5', fontSize: '12px', backgroundColor: '#101c1bcc', padding: { x: 6, y: 4 }, align: 'center' }).setOrigin(0.5).setDepth(12);
      this.trialMarkers.set(trial.id, { ring, label });
    }
    if (this.map.travelPoint) {
      this.add.text(this.map.travelPoint.x, this.map.travelPoint.y - 58, '⌁', { color: '#e2c977', fontSize: '34px' }).setOrigin(0.5).setDepth(11);
    }

    this.dialogue = new DialogueController(this.bridge, this.session);
    this.unsubscribeCommands = this.bridge.onCommand((command) => this.handleCommand(command));
    this.actionInput.attach();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.shutdown());
    this.events.once(Phaser.Scenes.Events.DESTROY, () => this.shutdown());
    this.bridge.update({
      status: 'ready', scene: 'Adventure', message: `${this.map.name} — explore, talk, and follow the signal.`,
      location: { mapId: this.map.id, name: this.map.name, region: this.map.region },
      dialogue: null, menu: 'none', prompt: null, interactionId: null, notification: null, enemies: [], trial: null,
    });
    this.reportEnemies();
    this.reportTrial();
    this.persistPosition(0);
    if (state.world.flags['chapter-conclusion-pending'] === true) {
      this.session.update((draft) => { draft.world.flags['chapter-conclusion-pending'] = false; });
      this.openMenu('chapter-end');
    }
  }

  update(time: number, delta: number): void {
    if (this.cleanedUp || !this.player?.sprite || this.transitioning) return;
    const state = this.session.getSnapshot().state;
    if (!state) return;
    if (state.settings.reducedMotion !== this.reducedMotion || state.settings.screenEffects !== this.screenEffects) {
      this.reducedMotion = state.settings.reducedMotion;
      this.screenEffects = state.settings.screenEffects;
      if (this.reducedMotion || !this.screenEffects) this.tweens.pauseAll();
      else this.tweens.resumeAll();
    }

    const menuPressed = this.actionInput.consumePress('menu');
    const interactPressed = this.actionInput.consumePress('interact');
    if (this.dialogue?.active) {
      this.player.sprite.setVelocityX(0);
      if (menuPressed) this.dialogue.close();
      else if (interactPressed) this.dialogue.handleCommand({ type: 'dialogue-advance' });
      this.syncModal();
      this.actionInput.clearPresses();
      return;
    }
    if (menuPressed) {
      this.openMenu(this.bridge.getSnapshot().menu === 'none' ? 'pause' : 'none');
    }
    if (this.modal === 'menu') {
      this.player.sprite.setVelocityX(0);
      this.actionInput.clearPresses();
      return;
    }

    const jumped = this.player.update(this.actionInput);
    const combatActions = this.updateCombat(delta);
    this.updateTrials(jumped, combatActions);
    if (this.pendingRespawn) {
      this.pendingRespawn = false;
      this.respawnPlayer();
      this.actionInput.clearPresses();
      return;
    }
    this.npcs.forEach((npc) => npc.update());
    this.updateSchedule(time, state.world.timeMinutes);
    const displayedTargetId = this.lastTargetId;
    this.currentTarget = findNearestInteraction(this.player.sprite.x, this.player.sprite.y, this.interactionTargets());
    const prompt = this.currentTarget ? (this.currentTarget.kind === 'seal' ? this.currentTarget.label : `E  ${this.currentTarget.label}`) : null;
    const targetId = this.currentTarget?.id ?? null;
    if (prompt !== this.lastPrompt || targetId !== this.lastTargetId) {
      this.lastPrompt = prompt;
      this.lastTargetId = targetId;
      this.bridge.update({ prompt, interactionId: targetId });
    }
    if (interactPressed) this.activateInteraction(displayedTargetId ?? undefined);
    this.actionInput.clearPresses();

    if (time - this.lastBridgeSnapshot > 80) {
      this.lastBridgeSnapshot = time;
      this.bridge.update({ player: this.player.position });
      this.reportEnemies();
      this.reportTrial();
    }
    if (time - this.lastSnapshot > 400) {
      const elapsed = this.lastSnapshot === 0 ? delta : time - this.lastSnapshot;
      this.lastSnapshot = time;
      this.persistPosition(elapsed);
    }
  }

  private reportEnemies(): void {
    this.bridge.update({
      enemies: [
        ...Array.from(this.enemies.values(), (enemy) => ({
          id: enemy.definition.id, name: enemy.definition.name, health: enemy.health,
          maxHealth: enemy.definition.health, state: enemy.state,
          telegraphRemainingMs: enemy.telegraphRemainingMs,
          x: Math.round(enemy.sprite.x), y: Math.round(enemy.sprite.y),
        })),
        ...(this.boss ? [{
          id: this.boss.definition.id, name: this.boss.definition.name, health: this.boss.health,
          maxHealth: this.boss.definition.health, state: this.boss.state,
          telegraphRemainingMs: this.boss.telegraphRemainingMs,
          x: Math.round(this.boss.sprite.x), y: Math.round(this.boss.sprite.y),
          phase: this.boss.phase, attackName: this.boss.attackName,
        }] : []),
      ],
    });
  }

  private reportTrial(): void {
    const trials = this.map.trials ?? [];
    if (trials.length === 0) {
      if (this.bridge.getSnapshot().trial !== null) this.bridge.update({ trial: null });
      return;
    }
    const state = this.session.getSnapshot().state;
    if (!state) return;
    if (state.world.flags['signature-awakened'] === true) {
      if (this.bridge.getSnapshot().trial !== null) this.bridge.update({ trial: null });
      return;
    }
    const completed = trials.filter((trial) => state.world.flags[trial.flag] === true).length;
    const current = trials.find((trial) => state.world.flags[trial.flag] !== true && (!trial.requiresFlag || state.world.flags[trial.requiresFlag] === true));
    this.bridge.update({ trial: {
      title: 'First Resonance trial', completed, total: trials.length,
      instruction: current?.instruction ?? 'All three resonances answer. Return to the Resonance Heart.',
    } });
  }

  private updateTrials(jumped: boolean, actions: { attacked: boolean; dodged: boolean; pulsed: boolean }): void {
    const state = this.session.getSnapshot().state;
    if (!state) return;
    for (const trial of this.map.trials ?? []) {
      if (state.world.flags[trial.flag] === true || (trial.requiresFlag && state.world.flags[trial.requiresFlag] !== true)) continue;
      const performed = trial.action === 'jump' ? jumped : trial.action === 'attack' ? actions.attacked : actions.dodged;
      const dx = this.player.sprite.x - trial.x;
      const dy = (this.player.sprite.y - trial.y) * 0.75;
      if (!performed || Math.sqrt(dx * dx + dy * dy) > trial.radius) continue;
      this.session.update((draft) => {
        draft.world.flags[trial.flag] = true;
        const complete = (this.map.trials ?? []).every((entry) => entry.id === trial.id || draft.world.flags[entry.flag] === true);
        if (complete) draft.world.flags['shrine-tutorial-complete'] = true;
      });
      const marker = this.trialMarkers.get(trial.id);
      marker?.ring.destroy();
      marker?.label.destroy();
      this.trialMarkers.delete(trial.id);
      const complete = this.session.getSnapshot().state?.world.flags['shrine-tutorial-complete'] === true;
      const message = complete ? 'All three resonances answer. Return to the Resonance Heart.' : `${trial.instruction.replace(/\.$/, '')} — resonance accepted.`;
      this.bridge.update({ notification: message });
      this.session.report(message);
      this.reportTrial();
      break;
    }
  }

  private interactionTargets(): InteractionTarget[] {
    const targets: InteractionTarget[] = [];
    this.npcs.forEach((npc, id) => targets.push({ id: `npc:${id}`, kind: 'npc', label: `Talk to ${npc.definition.name} · ${npc.activity}`, x: npc.sprite.x, y: npc.sprite.y, radius: 92 }));
    this.collectibles.forEach((sprite, id) => {
      const item = this.map.collectibles.find((entry) => entry.id === id);
      if (item) targets.push({ id: `item:${id}`, kind: 'collectible', label: `Collect ${item.name}`, x: sprite.x, y: sprite.y, radius: 76 });
    });
    for (const exit of this.map.exits) targets.push({ id: `exit:${exit.id}`, kind: 'exit', label: `Travel to ${exit.label}`, x: exit.x, y: exit.y, radius: 105 });
    const state = this.session.getSnapshot().state;
    for (const mechanism of this.map.mechanisms) {
      const used = state?.world.flags[mechanism.flag] === true;
      const label = mechanism.checkpoint ? (used ? `Rest at ${mechanism.name}` : `Activate ${mechanism.name}`) : used ? `${mechanism.name} · already investigated` : `Investigate ${mechanism.name}`;
      targets.push({ id: `mechanism:${mechanism.id}`, kind: 'mechanism', label, x: mechanism.x, y: mechanism.y, radius: 100 });
    }
    for (const seal of this.map.resonanceSeals ?? []) {
      const attuned = state?.world.flags[seal.flag] === true;
      targets.push({ id: `seal:${seal.id}`, kind: 'seal', label: attuned ? `${seal.name} · attuned` : `Q  Verdant Pulse · ${seal.name}`, x: seal.x, y: seal.y, radius: 112 });
    }
    if (this.map.travelPoint) {
      const dormant = this.map.travelPoint.requiresFlag && state?.world.flags[this.map.travelPoint.requiresFlag] !== true;
      targets.push({ id: `travel:${this.map.travelPoint.id}`, kind: 'travel', label: `${dormant ? 'Dormant' : 'Use'} ${this.map.travelPoint.name}`, x: this.map.travelPoint.x, y: this.map.travelPoint.y, radius: 95 });
    }
    return targets;
  }

  private activateInteraction(targetId?: string): void {
    const targets = this.interactionTargets();
    const displayed = targetId ? targets.find((target) => target.id === targetId) : null;
    const target = displayed && findNearestInteraction(this.player.sprite.x, this.player.sprite.y, [displayed])
      ? displayed
      : findNearestInteraction(this.player.sprite.x, this.player.sprite.y, targets);
    this.currentTarget = target;
    if (target) this.performInteraction(target);
  }

  private performInteraction(target: InteractionTarget): void {
    const separator = target.id.indexOf(':');
    const kind = target.id.slice(0, separator);
    const id = target.id.slice(separator + 1);
    if (kind === 'npc') {
      const npc = this.npcs.get(id);
      if (!npc) return;
      this.setModal('dialogue');
      this.dialogue.start(npc.definition.dialogueId);
      return;
    }
    if (kind === 'seal') {
      const seal = (this.map.resonanceSeals ?? []).find((entry) => entry.id === id);
      if (!seal) return;
      const state = this.session.getSnapshot().state;
      const message = state?.world.flags[seal.flag] === true ? `${seal.name} is already attuned.` : !state || !hasVeyraPulse(state) ? 'This seal needs a Signature ability.' : `Press Q near ${seal.name} to release Verdant Pulse.`;
      this.session.report(message);
      return;
    }
    if (kind === 'item') {
      const item = this.map.collectibles.find((entry) => entry.id === id);
      if (!item) return;
      const state = this.session.getSnapshot().state;
      if (item.requiresFlag && state?.world.flags[item.requiresFlag] !== true) {
        this.session.report(item.lockedText ?? 'This cache is still sealed.');
        return;
      }
      this.session.update((draft) => {
        draft.world.flags[`collected:${this.map.id}:${item.id}`] = true;
        draft.player.inventory[item.itemId] = (draft.player.inventory[item.itemId] ?? 0) + 1;
        for (const [questId, quest] of Object.entries(draft.quests)) {
          const objectiveId = item.objectiveId ?? '';
          if (quest.status === 'active' && objectiveId && QUEST_CATALOG[questId]?.objectives[objectiveId]) {
            progressObjective(draft, questId, objectiveId, 1);
          }
        }
      });
      this.collectibles.get(id)?.destroy();
      this.collectibles.delete(id);
      this.currentTarget = null;
      this.lastPrompt = null;
      this.lastTargetId = null;
      this.bridge.update({ prompt: null, interactionId: null, notification: `${item.name} added to your inventory.` });
      this.session.report(`${item.name} collected.`);
      return;
    }
    if (kind === 'exit') {
      const exit = this.map.exits.find((entry) => entry.id === id);
      if (!exit) return;
      const state = this.session.getSnapshot().state;
      const missingFlag = exit.requiresFlag && state?.world.flags[exit.requiresFlag] !== true;
      const missingFlags = exit.requiresFlags?.some((flag) => state?.world.flags[flag] !== true) ?? false;
      if (missingFlag || missingFlags) {
        this.session.report(exit.lockedText ?? 'The way is locked.');
        return;
      }
      this.transitionTo(exit.targetMap, exit.targetSpawn);
      return;
    }
    if (kind === 'mechanism') {
      const mechanism = this.map.mechanisms.find((entry) => entry.id === id);
      if (!mechanism) return;
      const state = this.session.getSnapshot().state;
      if (mechanism.requiresFlag && state?.world.flags[mechanism.requiresFlag] !== true) {
        this.session.report(mechanism.lockedText ?? 'The mechanism does not answer yet.');
        return;
      }
      if (mechanism.checkpoint) {
        this.session.update((draft) => {
          draft.world.flags[mechanism.flag] = true;
          draft.player.health = draft.player.maxHealth;
          draft.player.veyra = draft.player.maxVeyra;
        });
        const message = mechanism.notification ?? 'Checkpoint recorded. Health and Veyra restored.';
        this.bridge.update({ notification: message });
        this.session.report(message);
        return;
      }
      if (state?.world.flags[mechanism.flag] === true) {
        if (mechanism.bossId && state.world.flags['thornwarden-defeated'] === true) {
          this.setModal('dialogue');
          this.dialogue.start('thornwarden-intro');
        } else if (mechanism.bossId) {
          this.boss?.awaken();
          this.session.report('Thornwarden is already awake. Watch the telegraph and use the recovery openings.');
        } else this.session.report('The mechanism is quiet now. Its record is in your journal.');
        return;
      }
      this.session.update((draft) => {
        draft.world.flags[mechanism.flag] = true;
        if (mechanism.signature) awakenSignature(draft, mechanism.signature);
        if (mechanism.objective) progressObjective(draft, mechanism.objective.questId, mechanism.objective.objectiveId, mechanism.objective.amount);
        if (mechanism.journalEntry) addJournalOnce(draft, mechanism.journalEntry);
        if (mechanism.experience) grantExperience(draft, mechanism.experience);
      });
      const message = mechanism.notification ?? 'The mechanism answers. A new journal record has been added.';
      this.bridge.update({ notification: message });
      this.session.report(mechanism.id === 'watchtower-mechanism' ? 'The mechanism turns without a visible power source.' : message);
      if (mechanism.signature) this.showPulseEffect();
      if (mechanism.enemyId) {
        const currentState = this.session.getSnapshot().state;
        if (currentState) this.spawnEnemies(currentState);
      }
      if (mechanism.bossId) this.boss?.awaken();
      if (mechanism.dialogueId) {
        this.setModal('dialogue');
        this.dialogue.start(mechanism.dialogueId);
      }
      return;
    }
    if (kind === 'travel' && this.map.travelPoint) {
      const state = this.session.getSnapshot().state;
      if (this.map.travelPoint.requiresFlag && state?.world.flags[this.map.travelPoint.requiresFlag] !== true) {
        this.session.report('This waystone is dormant. Follow the current chapter objective to awaken it.');
        return;
      }
      this.session.update((draft) => {
        if (!draft.world.travelPoints.includes(this.map.id)) draft.world.travelPoints.push(this.map.id);
      });
      this.openMenu('travel');
    }
  }

  private spawnEnemies(state: GameState): void {
    for (const enemyId of this.map.enemyIds) {
      if (this.enemies.has(enemyId)) continue;
      const definition = ENEMY_CATALOG[enemyId];
      if (!definition || definition.mapId !== this.map.id) throw new Error(`Invalid enemy ${enemyId} on map ${this.map.id}.`);
      if (definition.requiresFlag && state.world.flags[definition.requiresFlag] !== true) continue;
      if (state.world.flags[defeatFlag(this.map.id, enemyId)] === true) continue;
      const enemy = new EnemyEntity(this, definition);
      const solidPlatforms = this.platforms.filter((platform) => platform.getData('oneWay') !== true);
      this.physics.add.collider(enemy.sprite, solidPlatforms);
      this.enemies.set(enemyId, enemy);
    }
  }

  private spawnBoss(state: GameState): void {
    if (!this.map.bossId || this.boss) return;
    const definition = BOSS_CATALOG[this.map.bossId];
    if (!definition || definition.mapId !== this.map.id) throw new Error(`Invalid boss ${this.map.bossId} on map ${this.map.id}.`);
    if (state.world.flags[defeatFlag(this.map.id, definition.id)] === true || state.world.defeatedBosses.includes(definition.id)) return;
    this.boss = new ThornwardenEntity(this, definition);
    const solidPlatforms = this.platforms.filter((platform) => platform.getData('oneWay') !== true);
    this.physics.add.collider(this.boss.sprite, solidPlatforms);
    if (state.world.flags[`${definition.id}-awake`] === true) this.boss.awaken();
  }

  private updateCombat(delta: number): { attacked: boolean; dodged: boolean; pulsed: boolean } {
    const step = Math.max(0, delta);
    this.nextPlayerAttackInMs = Math.max(0, this.nextPlayerAttackInMs - step);
    this.playerDodgeRemainingMs = Math.max(0, this.playerDodgeRemainingMs - step);
    this.playerDodgeCooldownMs = Math.max(0, this.playerDodgeCooldownMs - step);
    this.pulseCooldownRemainingMs = Math.max(0, this.pulseCooldownRemainingMs - step);
    this.sincePulseMs += step;
    this.veyraSyncAccumulatorMs += step;
    if (this.veyraSyncAccumulatorMs >= 200) {
      const elapsed = this.veyraSyncAccumulatorMs;
      const priorSincePulse = this.sincePulseMs - elapsed;
      this.veyraSyncAccumulatorMs = 0;
      this.session.update((draft) => { regenerateVeyra(draft, elapsed, priorSincePulse); });
    }
    const actions = { attacked: false, dodged: false, pulsed: false };
    const attackPressed = this.actionInput.consumePress('attack');
    const heavyPressed = this.actionInput.consumePress('heavy');
    const dodgePressed = this.actionInput.consumePress('dodge');
    const pulsePressed = this.actionInput.consumePress('ability');
    const blocking = this.actionInput.isDown('block');
    if (blocking) this.player.sprite.setVelocityX(0);

    if (dodgePressed && this.playerDodgeRemainingMs === 0 && this.playerDodgeCooldownMs === 0) {
      const direction = Number(this.actionInput.isDown('right')) - Number(this.actionInput.isDown('left'));
      this.playerDodgeDirection = direction || (this.player.sprite.flipX ? -1 : 1);
      this.playerDodgeRemainingMs = 220;
      this.playerDodgeCooldownMs = 670;
      actions.dodged = true;
    }
    if (this.playerDodgeRemainingMs > 0) this.player.sprite.setVelocityX(this.playerDodgeDirection * 420);

    if ((attackPressed || heavyPressed) && this.nextPlayerAttackInMs === 0 && this.playerDodgeRemainingMs === 0) {
      const heavy = heavyPressed;
      const state = this.session.getSnapshot().state;
      if (state) {
        actions.attacked = true;
        const damage = playerAttackDamage(state, heavy);
        const facing = this.player.sprite.flipX ? -1 : 1;
        this.nextPlayerAttackInMs = heavy ? 650 : 320;
        this.showAttackEffect(facing, heavy);
        for (const [enemyId, enemy] of Array.from(this.enemies.entries())) {
          const dx = enemy.sprite.x - this.player.sprite.x;
          const dy = enemy.sprite.y - this.player.sprite.y;
          if (Math.abs(dx) > 92 || Math.abs(dy) > 72 || dx * facing < -14) continue;
          this.damageEnemy(enemyId, enemy, damage, facing);
        }
        if (this.boss) {
          const dx = this.boss.sprite.x - this.player.sprite.x;
          const dy = this.boss.sprite.y - this.player.sprite.y;
          if (Math.abs(dx) <= 132 && Math.abs(dy) <= 100 && dx * facing >= -20) this.damageBoss(damage, facing, false);
        }
      }
    }

    if (pulsePressed) actions.pulsed = this.tryVeyraPulse();
    for (const enemy of Array.from(this.enemies.values())) {
      enemy.update(delta, { x: this.player.sprite.x, y: this.player.sprite.y }, () => {
        this.damageFromEnemy(enemy, blocking);
      });
    }
    if (this.boss) {
      this.boss.update(delta, { x: this.player.sprite.x, y: this.player.sprite.y }, (damage, attackName) => {
        this.damageFromAttack(this.boss?.definition.name ?? 'Thornwarden', damage, blocking, attackName);
      });
      const phase = this.boss.consumePhaseChange();
      if (phase) {
        const message = `Thornwarden enters phase ${phase}. Its attack pattern changes; watch the named telegraph.`;
        this.bridge.update({ notification: message });
        this.session.report(message);
      }
    }
    return actions;
  }

  private tryVeyraPulse(): boolean {
    const state = this.session.getSnapshot().state;
    if (!state) return false;
    if (!hasVeyraPulse(state)) {
      this.session.report('No Signature ability is awake. Follow the Awakening quest to the First Resonance Shrine.');
      return false;
    }
    if (this.pulseCooldownRemainingMs > 0) {
      this.session.report(`Verdant Pulse is recovering for ${Math.ceil(this.pulseCooldownRemainingMs)} ms.`);
      return false;
    }
    let spent = false;
    this.session.update((draft) => { spent = spendVeyraPulse(draft, this.pulseCooldownRemainingMs); });
    if (!spent) {
      this.session.report('Not enough Veyra. Wait for regeneration or rest at a sanctuary.');
      return false;
    }
    this.pulseCooldownRemainingMs = VEYRA_PULSE_COOLDOWN_MS;
    this.sincePulseMs = 0;
    this.showPulseEffect();
    this.activateResonanceSeals();
    const facing = this.player.sprite.flipX ? -1 : 1;
    for (const [enemyId, enemy] of Array.from(this.enemies.entries())) {
      if (Math.abs(enemy.sprite.x - this.player.sprite.x) > VEYRA_PULSE_RADIUS || Math.abs(enemy.sprite.y - this.player.sprite.y) > 110) continue;
      this.damageEnemy(enemyId, enemy, VEYRA_PULSE_DAMAGE, facing);
    }
    if (this.boss && Math.abs(this.boss.sprite.x - this.player.sprite.x) <= VEYRA_PULSE_RADIUS && Math.abs(this.boss.sprite.y - this.player.sprite.y) <= 110) {
      this.damageBoss(VEYRA_PULSE_DAMAGE, facing, true);
    }
    return true;
  }

  private activateResonanceSeals(): void {
    const state = this.session.getSnapshot().state;
    if (!state) return;
    for (const seal of this.map.resonanceSeals ?? []) {
      if (state.world.flags[seal.flag] === true) continue;
      if (Math.abs(this.player.sprite.x - seal.x) > VEYRA_PULSE_RADIUS || Math.abs(this.player.sprite.y - seal.y) > 120) continue;
      if (seal.requiresFlag && state.world.flags[seal.requiresFlag] !== true) {
        const message = seal.requiresFlag === 'roots-inscription-read' ? 'The seal is dormant. Read the root-memory inscription before choosing the pattern.' : `${seal.name} does not answer yet.`;
        this.bridge.update({ notification: message });
        this.session.report(message);
        continue;
      }
      if (seal.sequenceGroup && seal.sequenceIndex !== undefined) {
        const group = (this.map.resonanceSeals ?? []).filter((entry) => entry.sequenceGroup === seal.sequenceGroup).sort((a, b) => (a.sequenceIndex ?? 0) - (b.sequenceIndex ?? 0));
        const expected = group.find((entry) => state.world.flags[entry.flag] !== true);
        if (expected?.id !== seal.id) {
          this.session.update((draft) => {
            group.forEach((entry) => { draft.world.flags[entry.flag] = false; });
          });
          this.sealMarkers.forEach((marker) => marker.setText('◎'));
          const message = `Wrong pattern: ${seal.name} rejects the pulse. ${group.map((entry) => entry.name.replace(' seal', '')).join(', ')} resets; try the inscription order again.`;
          this.bridge.update({ notification: message });
          this.session.report(message);
          continue;
        }
      }
      this.session.update((draft) => {
        draft.world.flags[seal.flag] = true;
        if (seal.journalEntry) addJournalOnce(draft, seal.journalEntry);
        if (seal.experience) grantExperience(draft, seal.experience);
        if (seal.rewardItem) draft.player.inventory[seal.rewardItem] = (draft.player.inventory[seal.rewardItem] ?? 0) + 1;
      });
      this.sealMarkers.get(seal.id)?.setText('◇');
      const message = seal.notification ?? `${seal.name} attuned.`;
      this.bridge.update({ notification: message });
      this.session.report(message);
    }
  }

  private damageEnemy(enemyId: string, enemy: EnemyEntity, amount: number, direction: number): void {
    const defeated = enemy.takeDamage(amount, direction);
    if (!defeated) return;
    let applied = false;
    this.session.update((draft) => { applied = applyEnemyDefeat(draft, enemy.definition); });
    this.enemies.delete(enemyId);
    enemy.destroy();
    if (!applied) return;
    const message = `${enemy.definition.name} defeated. Reward recorded once.`;
    this.reportEnemies();
    this.bridge.update({ notification: message });
    this.session.report(message);
  }

  private damageBoss(amount: number, direction: number, pulse: boolean): void {
    const boss = this.boss;
    if (!boss) return;
    const result = pulse ? boss.takePulse(amount, direction) : boss.takeDamage(amount, direction) ? 'damaged' : 'ignored';
    if (boss.health <= 0) {
      this.defeatBoss();
      return;
    }
    if (pulse && result === 'interrupted') this.session.report('Verdant Pulse interrupted Thornwarden’s telegraph. Strike the recovery opening!');
    else if (pulse && result === 'resistant') this.session.report('Thornwarden is resisting Pulse interruption briefly; use weapon attacks and watch the next telegraph.');
  }

  private defeatBoss(): void {
    const boss = this.boss;
    if (!boss) return;
    let applied = false;
    this.session.update((draft) => {
      const flag = defeatFlag(this.map.id, boss.definition.id);
      const rewardId = `boss-reward:${this.map.id}:${boss.definition.id}`;
      if (draft.world.flags[flag] === true || draft.world.claimedRewards.includes(rewardId)) return;
      applied = true;
      draft.world.flags[flag] = true;
      draft.world.flags['thornwarden-defeated'] = true;
      if (!draft.world.defeatedBosses.includes(boss.definition.id)) draft.world.defeatedBosses.push(boss.definition.id);
      draft.world.claimedRewards.push(rewardId);
      grantExperience(draft, boss.definition.reward.experience);
      draft.player.currency += boss.definition.reward.currency;
      for (const [itemId, count] of Object.entries(boss.definition.reward.items ?? {})) {
        draft.player.inventory[itemId] = (draft.player.inventory[itemId] ?? 0) + count;
      }
      progressObjective(draft, 'awakening', 'boss', 1);
      addJournalOnce(draft, 'thornwarden-restored');
    });
    boss.destroy();
    this.boss = null;
    this.reportEnemies();
    if (!applied) return;
    const message = 'Thornwarden lowers its thorn-crown. The disturbance is over; return to Eira to conclude The Awakening.';
    this.bridge.update({ notification: message });
    this.session.report(message);
  }

  private damageFromEnemy(enemy: EnemyEntity, blocking: boolean): void {
    this.damageFromAttack(enemy.definition.name, enemy.definition.damage, blocking);
  }

  private damageFromAttack(sourceName: string, incoming: number, blocking: boolean, attackName = ''): void {
    const dodging = this.playerDodgeRemainingMs > 0;
    let dealt = 0;
    let remaining = 0;
    this.session.update((draft) => {
      dealt = damagePlayer(draft, incoming, blocking, dodging);
      remaining = draft.player.health;
    });
    if (dealt <= 0) {
      if (dodging) this.bridge.update({ notification: `Dodged ${sourceName}'s attack.` });
      return;
    }
    const message = `${sourceName}${attackName ? `'s ${attackName}` : ''} hit you for ${dealt} health${blocking ? ' through your guard' : ''}.`;
    this.bridge.update({ notification: message });
    this.session.report(message);
    if (remaining <= 0) this.pendingRespawn = true;
  }

  private respawnPlayer(): void {
    if (this.transitioning) return;
    this.transitioning = true;
    const state = this.session.getSnapshot().state;
    const checkpoint = state?.world.flags[`checkpoint:${this.map.id}`] === true ? this.map.spawns.checkpoint : undefined;
    const spawn = checkpoint ?? this.map.spawns.default ?? { x: 160, y: 400 };
    this.session.update((draft) => {
      draft.player.health = draft.player.maxHealth;
      draft.player.veyra = draft.player.maxVeyra;
      draft.player.location = { mapId: this.map.id, x: spawn.x, y: spawn.y };
    });
    this.session.report(`You were overwhelmed. You recover at ${checkpoint ? `${this.map.name}'s recorded sanctuary` : `${this.map.name}'s entrance`} with health and Veyra restored.`);
    this.scene.restart();
  }

  private showAttackEffect(facing: number, heavy: boolean): void {
    if (this.reducedMotion || !this.screenEffects) return;
    const x = this.player.sprite.x + facing * 38;
    const y = this.player.sprite.y - 4;
    const effect = this.add.graphics().setDepth(40);
    effect.lineStyle(heavy ? 6 : 4, heavy ? 0xd89b4a : 0xe7d8b5, 0.9);
    effect.lineBetween(x - facing * 18, y - 22, x + facing * 18, y + 18);
    this.tweens.add({ targets: effect, alpha: 0, duration: heavy ? 260 : 170, onComplete: () => effect.destroy() });
  }

  private showPulseEffect(): void {
    if (this.reducedMotion || !this.screenEffects || !this.player) return;
    const effect = this.add.graphics().setDepth(40);
    effect.lineStyle(4, 0x78c6c2, 0.9).strokeCircle(0, 0, VEYRA_PULSE_RADIUS);
    effect.lineStyle(2, 0xe7d8b5, 0.75).strokeCircle(0, 0, VEYRA_PULSE_RADIUS * 0.72);
    effect.setPosition(this.player.sprite.x, this.player.sprite.y).setScale(0.2);
    this.tweens.add({ targets: effect, scale: 1, alpha: 0, duration: 360, onComplete: () => effect.destroy() });
  }

  private updateSchedule(time: number, minutes: number): void {
    if (time - this.lastSchedule < 1000) return;
    this.lastSchedule = time;
    this.npcs.forEach((npc) => {
      const entry = npcPositionAtTime(npc.definition, minutes, { x: npc.sprite.x, y: npc.sprite.y });
      npc.followSchedule(this, entry, this.reducedMotion || !this.screenEffects);
    });
  }

  private persistPosition(delta: number): void {
    if (!this.player) return;
    this.session.update((draft) => {
      draft.player.location = { mapId: this.map.id, x: Math.round(this.player.sprite.x), y: Math.round(this.player.sprite.y) };
      draft.player.playTimeSeconds += Math.max(0, delta) / 1000;
      draft.world.timeMinutes = Math.min(7 * 24 * 60, draft.world.timeMinutes + Math.max(0, delta) / 4000);
    });
  }

  private transitionTo(mapId: string, spawnId = 'default'): void {
    const map = MAP_CATALOG[mapId];
    if (!map || this.transitioning) return;
    const spawn = map.spawns[spawnId] ?? map.spawns.default ?? { x: 160, y: 400 };
    this.transitioning = true;
    this.session.update((draft) => {
      draft.player.location = { mapId, x: spawn.x, y: spawn.y };
      if (!draft.world.discoveredMaps.includes(mapId)) draft.world.discoveredMaps.push(mapId);
    });
    this.scene.restart();
  }

  private openMenu(menu: 'pause' | 'journal' | 'map' | 'settings' | 'travel' | 'chapter-end' | 'none'): void {
    if (this.dialogue?.active && menu !== 'none') return;
    this.setModal(menu === 'none' ? null : 'menu');
    this.bridge.update({ menu });
  }

  private setModal(modal: 'dialogue' | 'menu' | null): void {
    if (this.cleanedUp) return;
    this.modal = modal;
    if (modal) {
      this.player?.sprite?.setVelocity(0, 0);
      this.physics.world.pause();
    } else {
      this.actionInput.reset();
      this.physics.world.resume();
    }
  }

  private syncModal(): void {
    if (this.dialogue?.active && this.modal !== 'dialogue') this.setModal('dialogue');
    if (!this.dialogue?.active && this.modal === 'dialogue') {
      this.setModal(null);
      const state = this.session.getSnapshot().state;
      if (state?.world.flags['chapter-conclusion-pending'] === true) {
        this.session.update((draft) => { draft.world.flags['chapter-conclusion-pending'] = false; });
        this.openMenu('chapter-end');
      }
    }
  }

  private handleCommand(command: GameCommand): void {
    if (this.cleanedUp || !this.scene.isActive()) return;
    if (command.type === 'dialogue-advance' || command.type === 'dialogue-choice' || command.type === 'dialogue-close') {
      if (this.dialogue?.handleCommand(command)) this.syncModal();
      return;
    }
    if (command.type === 'interact') {
      if (!this.modal) this.activateInteraction(command.targetId);
      return;
    }
    if (command.type === 'open-menu') {
      this.openMenu(command.menu);
      return;
    }
    if (command.type === 'close-menu') {
      this.openMenu('none');
      return;
    }
    if (command.type === 'dismiss-notification') {
      this.bridge.update({ notification: null });
      return;
    }
    if (command.type === 'travel') {
      const state = this.session.getSnapshot().state;
      const map = MAP_CATALOG[command.mapId];
      if (!state || !map || !state.world.discoveredMaps.includes(command.mapId) || !state.world.travelPoints.includes(command.mapId)) {
        this.session.report('Activate the destination waystone before travelling there.');
        return;
      }
      this.openMenu('none');
      this.transitioning = true;
      this.session.update((draft) => { draft.player.location = { mapId: command.mapId, x: command.x, y: command.y }; });
      this.scene.restart();
    }
  }

  private shutdown(): void {
    if (this.cleanedUp) return;
    this.cleanedUp = true;
    this.unsubscribeCommands?.();
    this.unsubscribeCommands = null;
    this.actionInput.detach();
    this.dialogue?.close();
    this.bridge.update({ prompt: null, interactionId: null, menu: 'none', enemies: [], trial: null });
  }
}
