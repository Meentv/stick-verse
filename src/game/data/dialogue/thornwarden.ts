import type { DialogueDefinition } from '../../dialogue/DialogueTypes';

export const thornwardenDialogue: DialogueDefinition = {
  id: 'thornwarden-intro', npcId: 'thornwarden',
  start: (state) => state.world.flags['thornwarden-defeated'] === true ? 'after' : 'presence',
  nodes: {
    presence: {
      speaker: 'Thornwarden', role: 'Disturbed guardian',
      text: 'The thorn-crown tightens around a voice that is not quite its own. “Another signal,” it says. “Another hand that thinks the roots exist to be used.”',
      choices: [
        { id: 'end-disturbance', text: 'I will end the disturbance, not the guardian.', next: 'answer', effects: [{ type: 'flag', flag: 'thornwarden-answer-mercy', value: true, onceId: 'thornwarden-answer-mercy' }] },
        { id: 'stand-ground', text: 'Then teach me why the roots are closed.', next: 'answer', effects: [{ type: 'flag', flag: 'thornwarden-answer-defiance', value: true, onceId: 'thornwarden-answer-defiance' }] },
      ],
    },
    answer: { speaker: 'Thornwarden', role: 'Disturbed guardian', text: '“Then read my attacks.” Root swipe, thorn volley, guardian break: each phase announces itself. Strike during the opening after an attack, or interrupt a telegraph with a well-timed Pulse.' },
    after: { speaker: 'Thornwarden', role: 'Guardian at peace', text: 'The thorn-crown rests loose around the guardian’s shoulders. “The signal is quieter now. Tell Eira that the road remembers her.”' },
  },
};
