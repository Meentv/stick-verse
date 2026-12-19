import type { GameState } from '../state/GameState';

export type DialogueEffect =
  | { type: 'flag'; flag: string; value: string | number | boolean; onceId?: string }
  | { type: 'relationship'; npcId: string; delta: Partial<{ trust: number; respect: number; friendship: number; rivalry: number; uncertainty: number }>; memory?: string; onceId?: string }
  | { type: 'start-quest'; questId: string; onceId?: string }
  | { type: 'objective'; questId: string; objectiveId: string; amount: number; onceId?: string }
  | { type: 'complete-quest'; questId: string; onceId?: string }
  | { type: 'journal'; entryId: string; onceId?: string }
  | { type: 'experience'; amount: number; onceId?: string }
  | { type: 'rest'; onceId?: string };

export interface DialogueChoice {
  id: string;
  text: string;
  next?: string;
  condition?: (state: GameState) => boolean;
  effects?: DialogueEffect[];
}

export interface DialogueNode {
  speaker: string;
  role?: string;
  text: string;
  next?: string;
  choices?: DialogueChoice[];
  effects?: DialogueEffect[];
}

export interface DialogueDefinition {
  id: string;
  npcId: string;
  start: (state: GameState) => string;
  nodes: Record<string, DialogueNode>;
}
