export interface DialogueChoiceView {
  id: string;
  text: string;
}

export interface DialogueView {
  dialogueId: string;
  nodeId: string;
  speaker: string;
  role: string;
  text: string;
  portrait: string;
  choices: DialogueChoiceView[];
  canContinue: boolean;
}

export type MenuPanel = 'none' | 'journal' | 'pause' | 'map' | 'settings' | 'travel' | 'chapter-end';

export interface LocationView {
  mapId: string;
  name: string;
  region: string;
}

export interface EnemyRuntimeView {
  id: string;
  name: string;
  health: number;
  maxHealth: number;
  state: string;
  telegraphRemainingMs: number;
  x?: number;
  y?: number;
  phase?: number;
  attackName?: string;
}

export interface TrialRuntimeView {
  title: string;
  instruction: string;
  completed: number;
  total: number;
}

export type GameCommand =
  | { type: 'dialogue-advance' }
  | { type: 'dialogue-choice'; choiceId: string }
  | { type: 'dialogue-close' }
  | { type: 'open-menu'; menu: Exclude<MenuPanel, 'none'> }
  | { type: 'close-menu' }
  | { type: 'interact'; targetId?: string }
  | { type: 'dismiss-notification' }
  | { type: 'travel'; mapId: string; x: number; y: number };
