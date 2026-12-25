import type { GameState3D, RelationshipState3D } from '../state/GameState3D';

export type OrrenNodeId3D = 'intro' | 'beyond' | 'prepare' | 'own-map' | 'repeat' | 'road-response' | 'trusted';

export interface OrrenChoice3D {
  id: string;
  text: string;
  next?: OrrenNodeId3D;
  condition?: (state: GameState3D) => boolean;
  effects?: {
    met?: boolean;
    trust?: number;
    respect?: number;
    memory?: string;
    journal?: 'orren-expedition';
  };
}

export interface OrrenDialogueNode3D {
  speaker: 'Orren';
  text: string;
  choices?: OrrenChoice3D[];
}

export const ORREN_JOURNAL_3D = {
  'orren-expedition': {
    title: 'Orren’s unfinished road',
    text: 'Orren returned from beyond Verdant Reach after an expedition went wrong. He knows more about the wider regions than he first admitted.',
    category: 'memory',
  },
} as const;

export const ORREN_DIALOGUE_3D: Record<OrrenNodeId3D, OrrenDialogueNode3D> = {
  intro: {
    speaker: 'Orren',
    text: 'The map tells you where the road ends. It does not tell you what waits beyond it.',
    choices: [
      {
        id: 'ask-beyond',
        text: 'What waited beyond it for you?',
        next: 'beyond',
        effects: { met: true, trust: 2, respect: 1, memory: 'orren-expedition', journal: 'orren-expedition' },
      },
      {
        id: 'ask-danger',
        text: 'How do I prepare for the unknown?',
        next: 'prepare',
        effects: { met: true, respect: 2, memory: 'orren-preparation' },
      },
      {
        id: 'leave-orren',
        text: 'I will make my own map.',
        next: 'own-map',
        effects: { met: true },
      },
    ],
  },
  beyond: {
    speaker: 'Orren',
    text: 'A road that looked shorter on the return. I came back with fewer answers than I took. That is why I watch the forest road now.',
  },
  prepare: {
    speaker: 'Orren',
    text: 'Learn the ground before you trust it. Leave yourself a way back. And when something watches you, do not assume it has already decided to attack.',
  },
  'own-map': {
    speaker: 'Orren',
    text: 'Good. Just remember that an empty space on your map is not the same as an empty world.',
  },
  repeat: {
    speaker: 'Orren',
    text: 'The road is still there. So are the things we do not put on maps.',
    choices: [
      {
        id: 'ask-road',
        text: 'Tell me what you learned by listening.',
        next: 'road-response',
        condition: (state) => (state.npcs.orren?.trust ?? 0) < 3 && !state.npcs.orren?.memories.includes('orren-road-listened'),
        effects: { trust: 1, memory: 'orren-road-listened' },
      },
    ],
  },
  'road-response': {
    speaker: 'Orren',
    text: 'That a warning can be care rather than fear. You came back to hear it. That is why I will trust you with the next part of the road.',
  },
  trusted: {
    speaker: 'Orren',
    text: 'You listen before you leap. That is rarer than strength. When you are ready for the wider roads, I will tell you what I can.',
  },
};

export function orrenStartNode3D(state: GameState3D): OrrenNodeId3D {
  if (!state.world.orrenMet) return 'intro';
  return (state.npcs.orren?.trust ?? 0) >= 3 ? 'trusted' : 'repeat';
}

export function visibleOrrenChoices3D(state: GameState3D, nodeId: OrrenNodeId3D): OrrenChoice3D[] {
  if (nodeId === 'intro' && state.world.orrenMet) return [];
  return (ORREN_DIALOGUE_3D[nodeId].choices ?? []).filter((choice) => !choice.condition || choice.condition(state));
}

const emptyRelationship = (): RelationshipState3D => ({
  trust: 0,
  respect: 0,
  friendship: 0,
  rivalry: 0,
  uncertainty: 0,
  memories: [],
});

export interface OrrenChoiceResult3D {
  state: GameState3D;
  applied: boolean;
  nextNode: OrrenNodeId3D | null;
  journalAdded: boolean;
}

/** Applies a visible choice once; stale or hidden choices cannot mutate authoritative state. */
export function applyOrrenChoice3D(state: GameState3D, nodeId: OrrenNodeId3D, choiceId: string): OrrenChoiceResult3D {
  const choice = visibleOrrenChoices3D(state, nodeId).find((candidate) => candidate.id === choiceId);
  if (!choice) return { state, applied: false, nextNode: null, journalAdded: false };
  const next = structuredClone(state);
  const effects = choice.effects ?? {};
  if (effects.met) next.world.orrenMet = true;
  const relationship = next.npcs.orren ?? emptyRelationship();
  next.npcs.orren = relationship;
  const alreadyRemembered = effects.memory ? relationship.memories.includes(effects.memory) : false;
  if (!alreadyRemembered) {
    relationship.trust = Math.max(-100, Math.min(100, relationship.trust + (effects.trust ?? 0)));
    relationship.respect = Math.max(-100, Math.min(100, relationship.respect + (effects.respect ?? 0)));
    if (effects.memory) relationship.memories.push(effects.memory);
  }
  let journalAdded = false;
  if (effects.journal && !next.journal.includes(effects.journal)) {
    next.journal.push(effects.journal);
    journalAdded = true;
  }
  return { state: next, applied: true, nextNode: choice.next ?? null, journalAdded };
}
