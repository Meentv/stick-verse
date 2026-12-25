import { APPEARANCE_OPTIONS, createDefaultAppearance, type Appearance } from './Appearance';

export const SAVE_SCHEMA_3D = 4;
export const PREVIOUS_SAVE_SCHEMA_3D = 3;
export const APPEARANCE_SAVE_SCHEMA_3D = 2;
export const LEGACY_SAVE_SCHEMA_3D = 1;
export const GAME_VERSION_3D = '0.4.0-3d.4';
export const DEFAULT_WORLD_MINUTES_3D = 8 * 60;
export const MAX_WORLD_MINUTES_3D = 7 * 24 * 60;
export const WORLD_MINUTES_PER_SECOND_3D = 1 / 4000;
export const MAX_HEALTH = 100;
export const MAX_FOCUS = 100;
export const MAX_STAMINA = 100;

export const QUEST_STAGES = ['meet-eira', 'defeat-briar', 'awaken-stone', 'enter-gate', 'complete'] as const;
export type QuestStage = (typeof QUEST_STAGES)[number];

export interface Vector3State {
  x: number;
  y: number;
  z: number;
}

export interface RelationshipState3D {
  trust: number;
  respect: number;
  friendship: number;
  rivalry: number;
  uncertainty: number;
  memories: string[];
}

export interface GameState3D {
  player: {
    appearance: Appearance;
    health: number;
    focus: number;
    stamina: number;
    position: Vector3State;
    rotationY: number;
    playTimeSeconds: number;
  };
  world: {
    eiraMet: boolean;
    enemyDefeated: boolean;
    waystoneAwakened: boolean;
    gateEntered: boolean;
    orrenMet: boolean;
    timeMinutes: number;
  };
  questStage: QuestStage;
  npcs: Record<string, RelationshipState3D>;
  journal: string[];
  settings: {
    muted: boolean;
    reducedMotion: boolean;
  };
}

export interface SaveEnvelope3D {
  schemaVersion: typeof SAVE_SCHEMA_3D;
  gameVersion: string;
  savedAt: string;
  state: GameState3D;
}

export type GameEvent3D =
  | { type: 'met-eira' }
  | { type: 'enemy-defeated' }
  | { type: 'waystone-awakened' }
  | { type: 'gate-entered' };

export class SaveDataError3D extends Error {
  constructor(readonly code: 'missing' | 'corrupt' | 'unsupported-version' | 'storage', message: string) {
    super(message);
    this.name = 'SaveDataError3D';
  }
}

export function createDefaultAppearance3D(): Appearance {
  return {
    ...createDefaultAppearance(),
    name: 'The Traveller',
    skinColor: '#c98e6b',
    hairColor: '#20242b',
    eyeColor: '#20242b',
    outfitColor: '#287f7d',
    trouserColor: '#263d52',
    bootColor: '#59402f',
    gloveColor: '#c98e6b',
    accessory: 'scarf',
  };
}

export function createInitialState3D(appearance: Appearance = createDefaultAppearance3D()): GameState3D {
  return {
    player: {
      appearance: structuredClone(appearance),
      health: MAX_HEALTH,
      focus: MAX_FOCUS,
      stamina: MAX_STAMINA,
      position: { x: 0, y: 1.05, z: 10 },
      rotationY: 0,
      playTimeSeconds: 0,
    },
    world: { eiraMet: false, enemyDefeated: false, waystoneAwakened: false, gateEntered: false, orrenMet: false, timeMinutes: DEFAULT_WORLD_MINUTES_3D },
    questStage: 'meet-eira',
    npcs: {},
    journal: [],
    settings: { muted: false, reducedMotion: false },
  };
}

export const WEAPON_DAMAGE_3D = {
  'training-blade': { light: 18, heavy: 34 },
  'acolyte-staff': { light: 14, heavy: 28 },
  unarmed: { light: 10, heavy: 20 },
} as const satisfies Record<Appearance['startingWeapon'], { light: number; heavy: number }>;

export function objectiveForStage(stage: QuestStage): string {
  switch (stage) {
    case 'meet-eira': return 'Speak with Eira beside the Havenwood path.';
    case 'defeat-briar': return 'Defeat the Briarling blocking the old road.';
    case 'awaken-stone': return 'Stand near the waystone and release Verdant Pulse (Q).';
    case 'enter-gate': return 'Pass through the opened root gate.';
    case 'complete': return 'The signal is awake. Havenwood remains open to explore.';
  }
}

function deriveQuestStage(world: GameState3D['world']): QuestStage {
  if (!world.eiraMet) return 'meet-eira';
  if (!world.enemyDefeated) return 'defeat-briar';
  if (!world.waystoneAwakened) return 'awaken-stone';
  if (!world.gateEntered) return 'enter-gate';
  return 'complete';
}

/** Applies only real gameplay events. Invalid sequence events do not bypass quest gates. */
export function reduceGameEvent3D(state: GameState3D, event: GameEvent3D): GameState3D {
  const next = structuredClone(state);
  switch (event.type) {
    case 'met-eira':
      next.world.eiraMet = true;
      break;
    case 'enemy-defeated':
      if (next.world.eiraMet && !next.world.enemyDefeated) {
        next.world.enemyDefeated = true;
        next.player.focus = Math.min(MAX_FOCUS, next.player.focus + 25);
      }
      break;
    case 'waystone-awakened':
      if (next.world.eiraMet && next.world.enemyDefeated) next.world.waystoneAwakened = true;
      break;
    case 'gate-entered':
      if (next.world.waystoneAwakened) next.world.gateEntered = true;
      break;
  }
  next.questStage = deriveQuestStage(next.world);
  return next;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function finiteInRange(value: unknown, minimum: number, maximum: number): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= minimum && value <= maximum;
}

function stringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((entry) => typeof entry === 'string' && entry.length > 0 && entry.length <= 64);
}

function validateAppearance3D(value: unknown): string[] {
  if (!isRecord(value)) return ['Appearance is missing.'];
  const errors: string[] = [];
  if (typeof value.name !== 'string' || value.name.trim().length < 1 || value.name.length > 32) errors.push('Player name is invalid.');
  if (typeof value.title !== 'string' || value.title.length > 32) errors.push('Player title is invalid.');
  for (const key of ['skinColor', 'hairColor', 'eyeColor', 'outfitColor', 'trouserColor', 'bootColor', 'gloveColor']) {
    if (typeof value[key] !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(value[key])) errors.push(`${key} must be a six-digit hex colour.`);
  }
  for (const [key, allowed] of Object.entries(APPEARANCE_OPTIONS)) {
    if (typeof value[key] !== 'string' || !allowed.includes(value[key])) errors.push(`${key} is invalid.`);
  }
  return errors;
}

export function validateGameState3D(value: unknown): string[] {
  const errors: string[] = [];
  if (!isRecord(value)) return ['Save state must be an object.'];
  if (!isRecord(value.player) || !isRecord(value.world) || !isRecord(value.settings)) {
    return ['Save state is missing player, world, or settings data.'];
  }
  const { player, world, settings } = value;
  errors.push(...validateAppearance3D(player.appearance));
  for (const key of ['health', 'focus', 'stamina'] as const) {
    if (!finiteInRange(player[key], 0, 100)) errors.push(`${key} must be between 0 and 100.`);
  }
  if (!finiteInRange(player.playTimeSeconds, 0, 100_000_000)) errors.push('Play time is invalid.');
  if (!finiteInRange(player.rotationY, -Math.PI * 20, Math.PI * 20)) errors.push('Player rotation is invalid.');
  if (!isRecord(player.position)) errors.push('Player position is missing.');
  else {
    if (!finiteInRange(player.position.x, -18, 18)) errors.push('Player x position is outside Havenwood.');
    if (!finiteInRange(player.position.y, 0.45, 12)) errors.push('Player y position is invalid.');
    if (!finiteInRange(player.position.z, -23, 18)) errors.push('Player z position is outside Havenwood.');
  }
  for (const key of ['eiraMet', 'enemyDefeated', 'waystoneAwakened', 'gateEntered', 'orrenMet'] as const) {
    if (typeof world[key] !== 'boolean') errors.push(`${key} must be boolean.`);
  }
  if (!finiteInRange(world.timeMinutes, 0, MAX_WORLD_MINUTES_3D)) errors.push('World time is invalid.');
  if (!isRecord(value.npcs)) errors.push('NPC relationship data is missing.');
  else {
    for (const [npcId, relationship] of Object.entries(value.npcs)) {
      if (!npcId || npcId.length > 64 || !isRecord(relationship)) {
        errors.push('NPC relationship data is invalid.');
        continue;
      }
      for (const key of ['trust', 'respect', 'friendship', 'rivalry', 'uncertainty'] as const) {
        if (!finiteInRange(relationship[key], -100, 100)) errors.push(`${npcId} ${key} is invalid.`);
      }
      if (!stringArray(relationship.memories) || new Set(relationship.memories).size !== relationship.memories.length) {
        errors.push(`${npcId} memories are invalid.`);
      }
    }
  }
  if (!stringArray(value.journal) || new Set(value.journal).size !== value.journal.length) errors.push('Journal entries are invalid.');
  if (typeof value.questStage !== 'string' || !QUEST_STAGES.includes(value.questStage as QuestStage)) errors.push('Quest stage is invalid.');
  if (typeof settings.muted !== 'boolean' || typeof settings.reducedMotion !== 'boolean') errors.push('Settings are invalid.');
  if (errors.length === 0) {
    const expected = deriveQuestStage(world as unknown as GameState3D['world']);
    if (value.questStage !== expected) errors.push('Quest stage does not match world flags.');
    if (world.waystoneAwakened === true && (world.eiraMet !== true || world.enemyDefeated !== true)) {
      errors.push('Waystone awakening requires Eira and the defeated Briarling.');
    }
    if (world.gateEntered === true && world.waystoneAwakened !== true) errors.push('Gate entry requires an awakened waystone.');
  }
  return errors;
}

export function validateSaveEnvelope3D(value: unknown): string[] {
  if (!isRecord(value)) return ['Save envelope must be an object.'];
  if (value.schemaVersion !== SAVE_SCHEMA_3D) return [`Unsupported 3D save schema: ${String(value.schemaVersion)}.`];
  if (typeof value.gameVersion !== 'string' || value.gameVersion.length === 0) return ['Save game version is missing.'];
  if (typeof value.savedAt !== 'string' || !Number.isFinite(Date.parse(value.savedAt))) return ['Save timestamp is invalid.'];
  return validateGameState3D(value.state);
}

/** Migrates schema-1/2/3 journeys without discarding identity, progress, position, settings, or metadata. */
export function migrateSaveEnvelope3D(value: unknown): SaveEnvelope3D {
  if (!isRecord(value)) throw new SaveDataError3D('corrupt', 'Save envelope must be an object.');
  const supportedSchema = value.schemaVersion === SAVE_SCHEMA_3D
    || value.schemaVersion === PREVIOUS_SAVE_SCHEMA_3D
    || value.schemaVersion === APPEARANCE_SAVE_SCHEMA_3D
    || value.schemaVersion === LEGACY_SAVE_SCHEMA_3D;
  if (!supportedSchema) {
    throw new SaveDataError3D('unsupported-version', `Unsupported 3D save schema: ${String(value.schemaVersion)}.`);
  }
  if (value.schemaVersion === SAVE_SCHEMA_3D) {
    const errors = validateSaveEnvelope3D(value);
    if (errors.length > 0) throw new SaveDataError3D('corrupt', errors.join(' '));
    return structuredClone(value) as unknown as SaveEnvelope3D;
  }
  if (!isRecord(value.state) || !isRecord(value.state.player) || !isRecord(value.state.world)) {
    throw new SaveDataError3D('corrupt', 'Legacy 3D save is missing player or world data.');
  }
  let player: Record<string, unknown> = { ...value.state.player };
  if (value.schemaVersion === LEGACY_SAVE_SCHEMA_3D) {
    const appearance = createDefaultAppearance3D();
    if (typeof player.name === 'string') appearance.name = player.name;
    player = { ...player, appearance };
    delete player.name;
  }
  const migrated = {
    ...value,
    schemaVersion: SAVE_SCHEMA_3D,
    gameVersion: GAME_VERSION_3D,
    state: {
      ...value.state,
      player,
      world: {
        ...value.state.world,
        orrenMet: typeof value.state.world.orrenMet === 'boolean' ? value.state.world.orrenMet : false,
        timeMinutes: value.state.world.timeMinutes === undefined
          ? DEFAULT_WORLD_MINUTES_3D
          : value.state.world.timeMinutes,
      },
      npcs: isRecord(value.state.npcs) ? value.state.npcs : {},
      journal: stringArray(value.state.journal) ? value.state.journal : [],
    },
  };
  const errors = validateSaveEnvelope3D(migrated);
  if (errors.length > 0) throw new SaveDataError3D('corrupt', errors.join(' '));
  return structuredClone(migrated) as unknown as SaveEnvelope3D;
}

export function createSaveEnvelope3D(state: GameState3D, savedAt = new Date().toISOString()): SaveEnvelope3D {
  const copy = structuredClone(state);
  const errors = validateGameState3D(copy);
  if (errors.length > 0) throw new SaveDataError3D('corrupt', errors.join(' '));
  return { schemaVersion: SAVE_SCHEMA_3D, gameVersion: GAME_VERSION_3D, savedAt, state: copy };
}
