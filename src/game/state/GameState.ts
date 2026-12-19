export const SAVE_SCHEMA_VERSION = 2;
export const GAME_VERSION = '0.3.0';

export const DISCIPLINES = ['drive', 'forge', 'shift', 'command', 'echo'] as const;
export type DisciplineId = (typeof DISCIPLINES)[number];
export type SignatureId = 'resonant-memory' | 'gravitic-thread' | 'hollow-step' | 'ember-covenant' | 'mirror-pulse' | 'verdant-pulse' | 'silent-current';
export type AwakeningStage = 'none' | 'resonance' | 'synchrony' | 'sovereignty';
export type WeatherId = 'clear' | 'rain' | 'fog' | 'snow' | 'wind' | 'sandstorm' | 'storm';

export interface Appearance {
  name: string;
  title: string;
  skinColor: string;
  hairColor: string;
  eyeColor: string;
  outfitColor: string;
  trouserColor: string;
  bootColor: string;
  gloveColor: string;
  hairStyle: 'crop' | 'wave' | 'tie' | 'cloud';
  bodyPreset: 'balanced' | 'tall' | 'compact';
  headShape: 'round' | 'angular' | 'soft';
  facialStructure: 'soft' | 'defined' | 'sharp';
  eyeShape: 'round' | 'sharp' | 'calm';
  eyebrows: 'neutral' | 'raised' | 'stern';
  mouth: 'neutral' | 'smile' | 'firm';
  accessory: 'none' | 'headband' | 'scarf' | 'earring' | 'necklace';
  hairAccessory: 'none' | 'clip' | 'beads';
  marking: 'none' | 'stripe' | 'freckles' | 'scar';
  outfitStyle: 'traveler' | 'jacket' | 'cloak' | 'armor';
  cosmeticEffect: 'none' | 'motes' | 'embers' | 'ripples';
  startingWeapon: 'training-blade' | 'unarmed' | 'acolyte-staff';
}

export interface StartingLocation {
  mapId: string;
  x: number;
  y: number;
}

export interface QuestProgress {
  status: 'active' | 'completed';
  objectives: Record<string, number>;
  startedAt: number;
  completedAt?: number;
}

export interface RelationshipState {
  trust: number;
  respect: number;
  friendship: number;
  rivalry: number;
  uncertainty: number;
  memories: string[];
}

export interface WorldEventState {
  status: 'active' | 'completed' | 'missed';
  progress: number;
  startedAt?: number;
  completedAt?: number;
}

export interface GameSettings {
  musicVolume: number;
  effectsVolume: number;
  textSpeed: 'slow' | 'normal' | 'fast' | 'instant';
  screenEffects: boolean;
  reducedMotion: boolean;
}

export interface GameState {
  player: {
    appearance: Appearance;
    level: number;
    experience: number;
    health: number;
    maxHealth: number;
    veyra: number;
    maxVeyra: number;
    currency: number;
    inventory: Record<string, number>;
    equipment: {
      weapon: string | null;
      outfit: string | null;
      accessory: string | null;
      relic: string | null;
    };
    abilities: string[];
    signature: SignatureId | null;
    awakening: AwakeningStage;
    vow: string | null;
    affinities: Record<DisciplineId, number>;
    location: StartingLocation;
    playTimeSeconds: number;
  };
  world: {
    flags: Record<string, string | number | boolean>;
    discoveredMaps: string[];
    travelPoints: string[];
    defeatedBosses: string[];
    claimedRewards: string[];
    timeMinutes: number;
    weather: WeatherId;
  };
  quests: Record<string, QuestProgress>;
  npcs: Record<string, RelationshipState>;
  events: Record<string, WorldEventState>;
  journal: string[];
  settings: GameSettings;
}

export interface SaveEnvelope {
  schemaVersion: number;
  gameVersion: string;
  savedAt: string;
  state: GameState;
}

export class SaveDataError extends Error {
  constructor(readonly code: 'missing' | 'corrupt' | 'unsupported-version' | 'storage', message: string) {
    super(message);
    this.name = 'SaveDataError';
  }
}

export function createDefaultAppearance(): Appearance {
  return {
    name: 'Prototype Traveller',
    title: '',
    skinColor: '#e7d8b5',
    hairColor: '#24232b',
    eyeColor: '#17283d',
    outfitColor: '#58a6a6',
    trouserColor: '#40566b',
    bootColor: '#4b342b',
    gloveColor: '#e7d8b5',
    hairStyle: 'crop',
    bodyPreset: 'balanced',
    headShape: 'round',
    facialStructure: 'defined',
    eyeShape: 'round',
    eyebrows: 'neutral',
    mouth: 'neutral',
    accessory: 'none',
    hairAccessory: 'none',
    marking: 'none',
    outfitStyle: 'traveler',
    cosmeticEffect: 'none',
    startingWeapon: 'training-blade',
  };
}

/** The prototype uses the default location; the adventure creator supplies Havenwood explicitly. */
export function createNewGame(
  appearance: Appearance,
  startingLocation: StartingLocation = { mapId: 'test-chamber', x: 160, y: 400 },
): GameState {
  const weapon = appearance.startingWeapon === 'unarmed' ? null : appearance.startingWeapon;
  const inventory: Record<string, number> = { 'travel-ration': 2, 'traveler-outfit': 1 };
  if (weapon) inventory[weapon] = 1;
  return {
    player: {
      appearance: structuredClone(appearance),
      level: 1,
      experience: 0,
      health: 100,
      maxHealth: 100,
      veyra: 50,
      maxVeyra: 50,
      currency: 0,
      inventory,
      equipment: { weapon, outfit: 'traveler-outfit', accessory: null, relic: null },
      abilities: [],
      signature: null,
      awakening: 'none',
      vow: null,
      affinities: { drive: 0, forge: 0, shift: 0, command: 0, echo: 0 },
      location: structuredClone(startingLocation),
      playTimeSeconds: 0,
    },
    world: {
      flags: {},
      discoveredMaps: [startingLocation.mapId],
      travelPoints: [],
      defeatedBosses: [],
      claimedRewards: [],
      timeMinutes: 8 * 60,
      weather: 'clear',
    },
    quests: {},
    npcs: {},
    events: {},
    journal: [],
    settings: {
      musicVolume: 0.7,
      effectsVolume: 0.8,
      textSpeed: 'normal',
      screenEffects: true,
      reducedMotion: false,
    },
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function validStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((entry) => typeof entry === 'string');
}

function finiteInRange(value: unknown, minimum: number, maximum: number): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= minimum && value <= maximum;
}

const APPEARANCE_OPTIONS: Record<string, readonly string[]> = {
  hairStyle: ['crop', 'wave', 'tie', 'cloud'],
  bodyPreset: ['balanced', 'tall', 'compact'],
  headShape: ['round', 'angular', 'soft'],
  facialStructure: ['soft', 'defined', 'sharp'],
  eyeShape: ['round', 'sharp', 'calm'],
  eyebrows: ['neutral', 'raised', 'stern'],
  mouth: ['neutral', 'smile', 'firm'],
  accessory: ['none', 'headband', 'scarf', 'earring', 'necklace'],
  hairAccessory: ['none', 'clip', 'beads'],
  marking: ['none', 'stripe', 'freckles', 'scar'],
  outfitStyle: ['traveler', 'jacket', 'cloak', 'armor'],
  cosmeticEffect: ['none', 'motes', 'embers', 'ripples'],
  startingWeapon: ['training-blade', 'unarmed', 'acolyte-staff'],
};

/** Returns every detectable issue; callers must never apply invalid data to a live session. */
export function validateGameState(value: unknown): string[] {
  const errors: string[] = [];
  if (!isRecord(value)) return ['Save state must be an object.'];
  if (!isRecord(value.player) || !isRecord(value.world) || !isRecord(value.settings)) {
    return ['Save state is missing player, world, or settings data.'];
  }
  const player = value.player;
  const world = value.world;
  const settings = value.settings;
  if (!isRecord(player.appearance)) errors.push('Appearance is missing.');
  else {
    const appearance = player.appearance;
    if (typeof appearance.name !== 'string' || appearance.name.trim().length < 1 || appearance.name.length > 24) {
      errors.push('Character name must contain 1–24 characters.');
    }
    if (typeof appearance.title !== 'string' || appearance.title.length > 32) errors.push('Character title is invalid.');
    for (const key of ['skinColor', 'hairColor', 'eyeColor', 'outfitColor', 'trouserColor', 'bootColor', 'gloveColor']) {
      if (typeof appearance[key] !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(appearance[key])) {
        errors.push(`${key} must be a six-digit hex colour.`);
      }
    }
    for (const [key, allowed] of Object.entries(APPEARANCE_OPTIONS)) {
      if (typeof appearance[key] !== 'string' || !allowed.includes(appearance[key])) errors.push(`${key} is invalid.`);
    }
  }
  for (const key of ['level', 'experience', 'health', 'maxHealth', 'veyra', 'maxVeyra', 'currency', 'playTimeSeconds']) {
    if (typeof player[key] !== 'number' || !Number.isFinite(player[key]) || player[key] < 0) errors.push(`${key} must be a non-negative finite number.`);
  }
  if (typeof player.level === 'number' && (!Number.isInteger(player.level) || player.level < 1)) errors.push('Level must be a positive integer.');
  if (typeof player.health === 'number' && typeof player.maxHealth === 'number' && player.health > player.maxHealth) errors.push('Health exceeds maximum health.');
  if (typeof player.veyra === 'number' && typeof player.maxVeyra === 'number' && player.veyra > player.maxVeyra) errors.push('Veyra exceeds maximum Veyra.');
  if (!isRecord(player.inventory)) errors.push('Inventory must be an object.');
  else {
    for (const [itemId, count] of Object.entries(player.inventory)) {
      if (!itemId || typeof count !== 'number' || !Number.isInteger(count) || count < 0) errors.push(`Inventory entry ${itemId} is invalid.`);
    }
  }
  if (!isRecord(player.equipment)) errors.push('Equipment is missing.');
  if (!validStringArray(player.abilities)) errors.push('Abilities must be a string array.');
  if (player.signature !== null && !['resonant-memory', 'gravitic-thread', 'hollow-step', 'ember-covenant', 'mirror-pulse', 'verdant-pulse', 'silent-current'].includes(String(player.signature))) {
    errors.push('Signature is invalid.');
  }
  if (!['none', 'resonance', 'synchrony', 'sovereignty'].includes(String(player.awakening))) errors.push('Awakening stage is invalid.');
  if (player.vow !== null && typeof player.vow !== 'string') errors.push('Vow must be null or a string.');
  if (!isRecord(player.affinities)) errors.push('Discipline affinities are missing.');
  else {
    for (const discipline of DISCIPLINES) {
      if (!finiteInRange(player.affinities[discipline], 0, Number.MAX_SAFE_INTEGER)) errors.push(`${discipline} affinity is invalid.`);
    }
  }
  if (!isRecord(player.location) || typeof player.location.mapId !== 'string' || !finiteInRange(player.location.x, -100000, 100000) || !finiteInRange(player.location.y, -100000, 100000)) {
    errors.push('Player location is invalid.');
  }
  if (!isRecord(world.flags) || !validStringArray(world.discoveredMaps) || !validStringArray(world.travelPoints) || !validStringArray(world.defeatedBosses) || !validStringArray(world.claimedRewards)) {
    errors.push('World records are invalid.');
  }
  if (!finiteInRange(world.timeMinutes, 0, 7 * 24 * 60)) errors.push('World time is invalid.');
  if (!['clear', 'rain', 'fog', 'snow', 'wind', 'sandstorm', 'storm'].includes(String(world.weather))) errors.push('Weather is invalid.');
  for (const key of ['quests', 'npcs', 'events'] as const) {
    if (!isRecord(value[key])) errors.push(`${key} must be an object.`);
  }
  if (!validStringArray(value.journal)) errors.push('Journal must be a string array.');
  if (!finiteInRange(settings.musicVolume, 0, 1) || !finiteInRange(settings.effectsVolume, 0, 1)) errors.push('Audio volumes must be between 0 and 1.');
  if (!['slow', 'normal', 'fast', 'instant'].includes(String(settings.textSpeed))) errors.push('Text speed is invalid.');
  if (typeof settings.screenEffects !== 'boolean' || typeof settings.reducedMotion !== 'boolean') errors.push('Visual settings are invalid.');
  return errors;
}

/** Validates current data and migrates the original prototype schema without discarding its appearance. */
export function validateSaveEnvelope(value: unknown): SaveEnvelope {
  if (!isRecord(value)) throw new SaveDataError('corrupt', 'Save envelope must be an object.');
  if (value.schemaVersion === 1) {
    if (!isRecord(value.state) || !isRecord(value.state.player) || !isRecord(value.state.player.appearance)) {
      throw new SaveDataError('corrupt', 'Version-1 save has no migratable appearance.');
    }
    const migrated = structuredClone(value) as unknown as SaveEnvelope;
    migrated.schemaVersion = SAVE_SCHEMA_VERSION;
    migrated.state.player.appearance = {
      ...createDefaultAppearance(),
      ...migrated.state.player.appearance,
    };
    return validateSaveEnvelope(migrated);
  }
  if (value.schemaVersion !== SAVE_SCHEMA_VERSION) {
    throw new SaveDataError('unsupported-version', `Save schema ${String(value.schemaVersion)} is not supported by this build.`);
  }
  if (typeof value.gameVersion !== 'string' || typeof value.savedAt !== 'string' || Number.isNaN(Date.parse(value.savedAt))) {
    throw new SaveDataError('corrupt', 'Save metadata is invalid.');
  }
  const errors = validateGameState(value.state);
  if (errors.length > 0) throw new SaveDataError('corrupt', errors.join(' '));
  return structuredClone(value) as unknown as SaveEnvelope;
}
