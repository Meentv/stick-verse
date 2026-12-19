import type { DialogueDefinition } from '../../dialogue/DialogueTypes';
import { questReadyToComplete } from '../../quests/QuestSystem';

export const kaelDialogue: DialogueDefinition = {
  id: 'kael-main', npcId: 'kael',
  start: (state) => {
    if (state.quests['kael-repair']?.status === 'active' && questReadyToComplete(state, 'kael-repair')) return 'turn-in';
    if (state.quests['kael-repair']?.status === 'active') return 'progress';
    if (state.quests['kael-repair']?.status === 'completed') return 'repeat';
    return state.world.flags['kael-met'] ? 'offer' : 'intro';
  },
  nodes: {
    intro: { speaker: 'kael', text: 'If it has gears, I can probably fix it.', next: 'eira-line' },
    'eira-line': { speaker: 'eira', text: 'You said that about the watchtower.', next: 'kael-nearly' },
    'kael-nearly': { speaker: 'kael', text: 'And I nearly fixed it.', next: 'eira-exploded' },
    'eira-exploded': { speaker: 'eira', text: 'It exploded.', next: 'kael-punchline' },
    'kael-punchline': { speaker: 'kael', text: 'Nearly.', next: 'offer' },
    offer: {
      speaker: 'kael', text: 'Bring me two ancient gears from the tower and I will reinforce that coat of yours. Properly this time. No explosions promised.',
      choices: [
        { id: 'accept-kael', text: 'I will find the gears.', next: 'accepted', effects: [
          { type: 'flag', flag: 'kael-met', value: true, onceId: 'kael-met' },
          { type: 'start-quest', questId: 'kael-repair', onceId: 'start-kael-repair' },
          { type: 'relationship', npcId: 'kael', delta: { friendship: 1 }, memory: 'kael-repair-accepted', onceId: 'kael-accepted' },
        ] },
        { id: 'decline-kael', text: 'Perhaps after I see the tower.', next: 'declined', effects: [{ type: 'flag', flag: 'kael-met', value: true, onceId: 'kael-met-decline' }] },
      ],
    },
    accepted: { speaker: 'kael', text: 'Two gears. If you find three, I will be impressed. If you find a live mechanism, do not lick it.' },
    declined: { speaker: 'kael', text: 'Sensible. The tower and I have that in common: we reward caution.' },
    progress: { speaker: 'kael', text: 'Two gears, friend. The tower is full of old machinery, which is a polite way of saying “mind the sharp bits”.' },
    'turn-in': {
      speaker: 'kael', text: 'Those are the ones. Hold still; this reinforcement will add ten maximum health. Try not to test it immediately.',
      choices: [{ id: 'give-gears', text: 'Hand over the two ancient gears.', next: 'reinforced', condition: (state) => questReadyToComplete(state, 'kael-repair'), effects: [
        { type: 'complete-quest', questId: 'kael-repair', onceId: 'complete-kael-repair' },
        { type: 'flag', flag: 'kael-reinforced', value: true, onceId: 'kael-reinforced' },
        { type: 'relationship', npcId: 'kael', delta: { trust: 2, friendship: 1 }, memory: 'kael-reinforced', onceId: 'kael-reinforced-memory' },
      ] }],
    },
    reinforced: { speaker: 'kael', text: 'There. Nearly fixed becomes actually fixed. You did the dangerous part; I will take the credit for the hammering.' },
    repeat: { speaker: 'kael', text: 'The reinforcement is holding. If it stops holding, that is no longer a repair problem. That is a running problem.' },
  },
};
