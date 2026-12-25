import {
  MAX_FOCUS,
  MAX_HEALTH,
  MAX_STAMINA,
  MAX_WORLD_MINUTES_3D,
  type GameState3D,
  type RelationshipState3D,
} from '../state/GameState3D';

export type HavenwoodNpc3D = 'kael' | 'mira';
export type KaelNodeId3D = 'intro' | 'eira-line' | 'kael-nearly' | 'eira-exploded' | 'kael-punchline' | 'offer' | 'declined' | 'repeat';
export type MiraNodeId3D = 'intro' | 'offer' | 'lore' | 'rested';
export type HavenwoodNodeId3D = KaelNodeId3D | MiraNodeId3D;

export interface HavenwoodChoice3D {
  id: string;
  text: string;
  next?: HavenwoodNodeId3D;
  condition?: (state: GameState3D) => boolean;
  effects?: {
    met?: boolean;
    trust?: number;
    respect?: number;
    friendship?: number;
    memory?: string;
    journal?: 'mira-veyra-cost';
    rest?: boolean;
  };
}

export interface HavenwoodDialogueNode3D {
  speaker: 'Kael' | 'Eira' | 'Mira';
  text: string;
  next?: HavenwoodNodeId3D;
  choices?: HavenwoodChoice3D[];
}

export const HAVENWOOD_JOURNAL_3D = {
  'mira-veyra-cost': {
    title: 'The cost of power',
    text: 'Mira believes Veyra’s effects on living creatures cannot be understood by measuring power alone.',
    category: 'lore',
  },
} as const;

/**
 * Kael's canon introduction is playable, but his repair quest is deliberately not
 * offered until the Old Watchtower pickup route and reinforcement reward exist.
 */
export const KAEL_DIALOGUE_3D: Record<KaelNodeId3D, HavenwoodDialogueNode3D> = {
  intro: { speaker: 'Kael', text: 'If it has gears, I can probably fix it.', next: 'eira-line' },
  'eira-line': { speaker: 'Eira', text: 'You said that about the watchtower.', next: 'kael-nearly' },
  'kael-nearly': { speaker: 'Kael', text: 'And I nearly fixed it.', next: 'eira-exploded' },
  'eira-exploded': { speaker: 'Eira', text: 'It exploded.', next: 'kael-punchline' },
  'kael-punchline': { speaker: 'Kael', text: 'Nearly.', next: 'offer' },
  offer: {
    speaker: 'Kael',
    text: 'Bring me two ancient gears from the tower and I will reinforce that coat of yours. Properly this time. No explosions promised. The Watchtower route is not playable in this 3D slice yet, so I cannot offer that repair quest here.',
    choices: [
      {
        id: 'decline-kael',
        text: 'Perhaps after I see the tower.',
        next: 'declined',
        effects: { met: true },
      },
    ],
  },
  declined: { speaker: 'Kael', text: 'Sensible. The tower and I have that in common: we reward caution.' },
  repeat: { speaker: 'Kael', text: 'The reinforcement offer still needs two real Old Watchtower gears. Until that route exists in 3D, I can talk, but I will not mark a repair quest complete.' },
};

/** Mira's rest and observation branches are real; gathering is withheld until its forest route exists. */
export const MIRA_DIALOGUE_3D: Record<MiraNodeId3D, HavenwoodDialogueNode3D> = {
  intro: { speaker: 'Mira', text: 'Power is easy to notice. What it costs someone is harder to see.', next: 'offer' },
  offer: {
    speaker: 'Mira',
    text: 'The forest creatures are behaving strangely. I need three silverleaf sprigs for remedies. The Whispering Forest gathering route is not playable in this 3D slice yet; you can rest here or ask what I have observed.',
    choices: [
      {
        id: 'rest',
        text: 'Rest and recover for thirty minutes.',
        next: 'rested',
        effects: { met: true, rest: true },
      },
      {
        id: 'ask-veyra',
        text: 'What have you observed in the creatures?',
        next: 'lore',
        condition: (state) => !state.npcs.mira?.memories.includes('mira-veyra-cost'),
        effects: { met: true, respect: 1, memory: 'mira-veyra-cost', journal: 'mira-veyra-cost' },
      },
    ],
  },
  lore: { speaker: 'Mira', text: 'Their energy returns too quickly, as though something is repeating the last pattern. That is not the same as understanding it.' },
  rested: { speaker: 'Mira', text: 'Rest is not wasted time. Your health and Veyra are restored; thirty minutes pass, and we can continue when you are ready.' },
};

const emptyRelationship = (): RelationshipState3D => ({
  trust: 0,
  respect: 0,
  friendship: 0,
  rivalry: 0,
  uncertainty: 0,
  memories: [],
});

export function havenwoodNode3D(npc: HavenwoodNpc3D, nodeId: HavenwoodNodeId3D): HavenwoodDialogueNode3D | null {
  if (npc === 'kael') return KAEL_DIALOGUE_3D[nodeId as KaelNodeId3D] ?? null;
  return MIRA_DIALOGUE_3D[nodeId as MiraNodeId3D] ?? null;
}

export function havenwoodStartNode3D(npc: HavenwoodNpc3D, state: GameState3D): HavenwoodNodeId3D {
  if (npc === 'kael') return state.npcs.kael ? 'repeat' : 'intro';
  return state.npcs.mira ? 'offer' : 'intro';
}

export function visibleHavenwoodChoices3D(npc: HavenwoodNpc3D, state: GameState3D, nodeId: HavenwoodNodeId3D): HavenwoodChoice3D[] {
  const node = havenwoodNode3D(npc, nodeId);
  if (!node) return [];
  // A stale intro/offer cannot mutate state after the NPC has already been met.
  if (nodeId === 'intro' && state.npcs[npc]) return [];
  if (npc === 'kael' && nodeId === 'offer' && state.npcs.kael) return [];
  return (node.choices ?? []).filter((choice) => !choice.condition || choice.condition(state));
}

export interface HavenwoodChoiceResult3D {
  state: GameState3D;
  applied: boolean;
  nextNode: HavenwoodNodeId3D | null;
  journalAdded: boolean;
  rested: boolean;
}

/** Applies only currently visible choices, with idempotent metadata and real resource restoration. */
export function applyHavenwoodChoice3D(
  npc: HavenwoodNpc3D,
  state: GameState3D,
  nodeId: HavenwoodNodeId3D,
  choiceId: string,
): HavenwoodChoiceResult3D {
  const choice = visibleHavenwoodChoices3D(npc, state, nodeId).find((candidate) => candidate.id === choiceId);
  if (!choice) return { state, applied: false, nextNode: null, journalAdded: false, rested: false };
  const next = structuredClone(state);
  const effects = choice.effects ?? {};
  const relationship = next.npcs[npc] ?? emptyRelationship();
  if (effects.met || effects.memory) next.npcs[npc] = relationship;
  const alreadyRemembered = effects.memory ? relationship.memories.includes(effects.memory) : false;
  if (!alreadyRemembered) {
    relationship.trust = Math.max(-100, Math.min(100, relationship.trust + (effects.trust ?? 0)));
    relationship.respect = Math.max(-100, Math.min(100, relationship.respect + (effects.respect ?? 0)));
    relationship.friendship = Math.max(-100, Math.min(100, relationship.friendship + (effects.friendship ?? 0)));
    if (effects.memory) relationship.memories.push(effects.memory);
  }
  let journalAdded = false;
  if (effects.journal && !next.journal.includes(effects.journal)) {
    next.journal.push(effects.journal);
    journalAdded = true;
  }
  if (effects.rest) {
    next.player.health = MAX_HEALTH;
    next.player.focus = MAX_FOCUS;
    next.player.stamina = MAX_STAMINA;
    next.world.timeMinutes = Math.min(MAX_WORLD_MINUTES_3D, next.world.timeMinutes + 30);
  }
  return {
    state: next,
    applied: true,
    nextNode: choice.next ?? null,
    journalAdded,
    rested: Boolean(effects.rest),
  };
}
