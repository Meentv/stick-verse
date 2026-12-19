import type { SignatureId } from '../state/GameState';

export interface PlatformDefinition {
  x: number;
  y: number;
  width: number;
  height: number;
  color?: number;
}

export interface ExitDefinition {
  id: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  targetMap: string;
  targetSpawn: string;
  requiresFlag?: string;
  requiresFlags?: string[];
  lockedText?: string;
}

export interface CollectibleDefinition {
  id: string;
  name: string;
  itemId: string;
  x: number;
  y: number;
  objectiveId?: string;
  color?: number;
  requiresFlag?: string;
  lockedText?: string;
}

export interface MechanismDefinition {
  id: string;
  name: string;
  x: number;
  y: number;
  flag: string;
  objective?: { questId: string; objectiveId: string; amount: number };
  journalEntry?: string;
  experience?: number;
  notification?: string;
  enemyId?: string;
  bossId?: string;
  dialogueId?: string;
  requiresFlag?: string;
  lockedText?: string;
  signature?: SignatureId;
  checkpoint?: boolean;
}

export type TrialAction = 'jump' | 'attack' | 'dodge';

export interface TrialDefinition {
  id: string;
  action: TrialAction;
  instruction: string;
  x: number;
  y: number;
  radius: number;
  flag: string;
  requiresFlag?: string;
}

export interface ResonanceSealDefinition {
  id: string;
  name: string;
  x: number;
  y: number;
  flag: string;
  requiredAbility: string;
  requiresFlag?: string;
  sequenceGroup?: string;
  sequenceIndex?: number;
  journalEntry?: string;
  experience?: number;
  rewardItem?: string;
  notification?: string;
}

export interface MapDefinition {
  id: string;
  name: string;
  region: string;
  ambient: 'havenwood' | 'forest' | 'watchtower' | 'shrine' | 'roots' | 'arena';
  width: number;
  height: number;
  spawns: Record<string, { x: number; y: number }>;
  platforms: PlatformDefinition[];
  npcIds: string[];
  enemyIds: string[];
  bossId?: string;
  exits: ExitDefinition[];
  collectibles: CollectibleDefinition[];
  mechanisms: MechanismDefinition[];
  trials?: TrialDefinition[];
  resonanceSeals?: ResonanceSealDefinition[];
  travelPoint?: { id: string; name: string; x: number; y: number; requiresFlag?: string };
}
