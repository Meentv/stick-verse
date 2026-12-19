import type { DialogueDefinition } from '../../dialogue/DialogueTypes';
import { questReadyToComplete } from '../../quests/QuestSystem';

export const eiraDialogue: DialogueDefinition = {
  id: 'eira-main', npcId: 'eira',
  start: (state) => {
    if (!state.world.flags['eira-first-complete'] && !state.world.flags['awakening-started']) return 'first';
    if (state.quests['lost-field-notes']?.status === 'active' && questReadyToComplete(state, 'lost-field-notes')) return 'notes-return';
    if (state.world.flags['thornwarden-defeated'] === true && state.world.flags['verdant-reach-complete'] !== true) return 'awakening-return';
    if (!state.world.flags['awakening-started']) return 'offer';
    if (state.world.flags['verdant-reach-complete'] === true) return 'post-chapter';
    if (state.quests['lost-field-notes']?.status === 'active') return 'notes-progress';
    return 'repeat';
  },
  nodes: {
    first: {
      speaker: 'eira', text: 'You are not from around here, are you?',
      choices: [
        { id: 'what-making', text: 'What makes you say that?', next: 'what-response', effects: [{ type: 'relationship', npcId: 'eira', delta: { respect: 1 }, onceId: 'eira-ask-curious' }] },
        { id: 'trying-find', text: 'I am trying to find my way.', next: 'lost-response', effects: [{ type: 'relationship', npcId: 'eira', delta: { trust: 1 }, onceId: 'eira-ask-lost' }] },
        { id: 'does-matter', text: 'Does it matter?', next: 'matter-response', effects: [{ type: 'relationship', npcId: 'eira', delta: { uncertainty: -1 }, onceId: 'eira-ask-matter' }] },
      ],
    },
    'what-response': { speaker: 'eira', text: 'People who belong here usually know which paths not to take.', next: 'offer' },
    'lost-response': { speaker: 'eira', text: 'Then you picked an interesting place to get lost. The forest has been behaving strangely.', next: 'offer' },
    'matter-response': { speaker: 'eira', text: 'It matters if the path you take leads into somewhere that has stopped following its own rules.', next: 'offer' },
    offer: {
      speaker: 'eira', text: 'Old mechanisms are waking and my field notes have gone missing. I could use another pair of eyes. Will you help me investigate?',
      choices: [
        {
          id: 'accept', text: 'I will help. Show me what you found.', next: 'accepted',
          effects: [
            { type: 'flag', flag: 'eira-first-complete', value: true, onceId: 'eira-first-complete' },
            { type: 'flag', flag: 'awakening-started', value: true, onceId: 'awakening-started' },
            { type: 'start-quest', questId: 'awakening', onceId: 'start-awakening' },
            { type: 'start-quest', questId: 'lost-field-notes', onceId: 'start-notes' },
            { type: 'objective', questId: 'awakening', objectiveId: 'speak', amount: 1, onceId: 'awakening-speak' },
            { type: 'relationship', npcId: 'eira', delta: { trust: 2, friendship: 1 }, memory: 'eira-first-meeting', onceId: 'eira-accepted' },
            { type: 'journal', entryId: 'prologue-arrival', onceId: 'journal-arrival' },
          ],
        },
        { id: 'later', text: 'I need to prepare first.', next: 'later', effects: [{ type: 'flag', flag: 'eira-first-complete', value: true, onceId: 'eira-declined-first' }] },
      ],
    },
    accepted: { speaker: 'eira', text: 'Start with the Old Watchtower road beyond Whispering Forest. And if you find loose pages with my mark, bring them back. Some of them describe places that should not exist.' },
    later: { speaker: 'eira', text: 'Prepare quickly, then. The forest did not wait for me to feel ready.' },
    'notes-progress': { speaker: 'eira', text: 'Any pages yet? Check the village, the forest and the watchtower. I would rather have a strange answer than a comfortable guess.' },
    'notes-return': {
      speaker: 'eira', text: 'You found all three? Let me see them before the damp destroys another word.',
      choices: [
        {
          id: 'return-notes', text: 'Here are all three notes.', next: 'notes-reward',
          condition: (state) => questReadyToComplete(state, 'lost-field-notes'),
          effects: [
            { type: 'complete-quest', questId: 'lost-field-notes', onceId: 'complete-notes' },
            { type: 'flag', flag: 'lost-field-notes-returned', value: true, onceId: 'lost-field-notes-returned' },
            { type: 'flag', flag: 'hidden-ruin-lead', value: true, onceId: 'hidden-ruin-lead' },
            { type: 'journal', entryId: 'unmapped-ruin', onceId: 'journal-unmapped-ruin' },
            { type: 'relationship', npcId: 'eira', delta: { trust: 3, respect: 2 }, memory: 'eira-notes-returned', onceId: 'eira-notes-returned' },
          ],
        },
        { id: 'not-yet', text: 'Not yet. I want to check them first.' },
      ],
    },
    'notes-reward': { speaker: 'eira', text: 'These pages describe a ruin absent from every map I know. Take this archive lens; its markings match the cipher. We have a lead, not an answer.' },
    'awakening-return': {
      speaker: 'eira', text: 'The forest is quiet. I felt the watchtower cipher change from here. Tell me what happened at the shrine and beneath the roots.',
      choices: [{
        id: 'conclude-awakening', text: 'Verdant Pulse answered. Thornwarden’s disturbance is over.', next: 'chapter-conclusion',
        effects: [
          { type: 'flag', flag: 'awakening-concluded', value: true, onceId: 'awakening-concluded' },
          { type: 'objective', questId: 'awakening', objectiveId: 'conclusion', amount: 1, onceId: 'awakening-conclusion-objective' },
          { type: 'complete-quest', questId: 'awakening', onceId: 'complete-awakening' },
          { type: 'flag', flag: 'verdant-reach-complete', value: true, onceId: 'verdant-reach-complete' },
          { type: 'flag', flag: 'chapter-conclusion-pending', value: true, onceId: 'chapter-conclusion-pending' },
          { type: 'journal', entryId: 'verdant-reach-conclusion', onceId: 'journal-verdant-reach-conclusion' },
          { type: 'relationship', npcId: 'eira', delta: { trust: 2, respect: 2 }, memory: 'eira-awakening-concluded', onceId: 'eira-awakening-concluded' },
        ],
      }],
    },
    'chapter-conclusion': { speaker: 'eira', text: 'Then Verdant Reach: The Awakening is complete. You did not restore every answer, and Thornwarden was not simply evil. You listened, learned, and ended the disturbance. I will preserve this account. The wider mysteries remain, but this chapter has reached its ending.' },
    'post-chapter': {
      speaker: 'eira', text: 'The account is safe, the roots are quiet, and Thornwarden’s road is open. Havenwood and the places you restored remain available to explore. The First Resonance was a beginning, not a final explanation of the Sundering.',
      choices: [{ id: 'post-chapter-notes', text: 'I still have your field notes to find.', next: 'notes-progress', condition: (state) => state.quests['lost-field-notes']?.status === 'active' && !questReadyToComplete(state, 'lost-field-notes') }],
    },
    repeat: {
      speaker: 'eira', text: 'The watchtower record contradicts the date I was taught. I keep checking the cipher, as though repetition might make it sensible.',
      choices: [
        { id: 'ask-records', text: 'What do you think really happened?', next: 'records-response', effects: [{ type: 'relationship', npcId: 'eira', delta: { trust: 1 }, memory: 'eira-contradictory-records', onceId: 'eira-records-memory' }] },
        { id: 'leave-records', text: 'I will look for more evidence.' },
      ],
    },
    'records-response': { speaker: 'eira', text: 'That someone wanted the old road forgotten. Whether they succeeded is another question.' },
  },
};
