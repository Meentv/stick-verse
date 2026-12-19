import type { DialogueDefinition } from '../../dialogue/DialogueTypes';
import { questReadyToComplete } from '../../quests/QuestSystem';

const restChoice = { id: 'rest', text: 'Rest and recover for thirty minutes.', next: 'rested', effects: [{ type: 'rest' as const }] };

export const miraDialogue: DialogueDefinition = {
  id: 'mira-main', npcId: 'mira',
  start: (state) => {
    if (state.quests['mira-supplies']?.status === 'active' && questReadyToComplete(state, 'mira-supplies')) return 'turn-in';
    if (state.quests['mira-supplies']?.status === 'active') return 'progress';
    if (state.quests['mira-supplies']?.status === 'completed') return 'repeat';
    return 'intro';
  },
  nodes: {
    intro: { speaker: 'mira', text: 'Power is easy to notice. What it costs someone is harder to see.', next: 'offer' },
    offer: {
      speaker: 'mira', text: 'The forest creatures are behaving strangely. I need three silverleaf sprigs for remedies. You can help, rest here, or ask what I have observed.',
      choices: [
        { id: 'help-mira', text: 'I will gather the silverleaf.', next: 'accepted', effects: [
          { type: 'start-quest', questId: 'mira-supplies', onceId: 'start-mira-supplies' },
          { type: 'relationship', npcId: 'mira', delta: { trust: 1 }, memory: 'mira-supplies-accepted', onceId: 'mira-supplies-accepted' },
        ] },
        restChoice,
        { id: 'ask-veyra', text: 'What have you observed in the creatures?', next: 'lore', effects: [
          { type: 'journal', entryId: 'mira-veyra-cost', onceId: 'mira-veyra-journal' },
          { type: 'relationship', npcId: 'mira', delta: { respect: 1 }, memory: 'mira-veyra-cost', onceId: 'mira-veyra-memory' },
        ] },
      ],
    },
    accepted: { speaker: 'mira', text: 'Thank you. Take only what you need, and do not assume a frightened creature is a malicious one.' },
    lore: { speaker: 'mira', text: 'Their energy returns too quickly, as though something is repeating the last pattern. That is not the same as understanding it.' },
    rested: { speaker: 'mira', text: 'Rest is not wasted time. Your health and Veyra are restored; we can continue when you are ready.' },
    progress: { speaker: 'mira', text: 'Silverleaf grows along the raised forest paths. Three sprigs will be enough. You can also rest here whenever you need.' , choices: [restChoice] },
    'turn-in': {
      speaker: 'mira', text: 'These are healthy sprigs. You have my thanks—and these travel rations for the road.',
      choices: [{ id: 'give-herbs', text: 'Give Mira the three silverleaf sprigs.', next: 'rewarded', condition: (state) => questReadyToComplete(state, 'mira-supplies'), effects: [
        { type: 'complete-quest', questId: 'mira-supplies', onceId: 'complete-mira-supplies' },
        { type: 'relationship', npcId: 'mira', delta: { trust: 2, friendship: 1 }, memory: 'mira-supplies-returned', onceId: 'mira-supplies-returned' },
      ] }],
    },
    rewarded: { speaker: 'mira', text: 'The village will benefit from your care. Come back if the road takes more from you than you expected.', choices: [restChoice] },
    repeat: { speaker: 'mira', text: 'Your kindness is becoming a habit. I approve, but do not neglect your own recovery.', choices: [restChoice] },
  },
};
