import type { DialogueDefinition } from '../../dialogue/DialogueTypes';

export const orrenDialogue: DialogueDefinition = {
  id: 'orren-main', npcId: 'orren',
  start: (state) => state.world.flags['orren-met'] ? ((state.npcs.orren?.trust ?? 0) >= 3 ? 'trusted' : 'repeat') : 'intro',
  nodes: {
    intro: {
      speaker: 'orren', text: 'The map tells you where the road ends. It does not tell you what waits beyond it.',
      choices: [
        { id: 'ask-beyond', text: 'What waited beyond it for you?', next: 'beyond', effects: [
          { type: 'flag', flag: 'orren-met', value: true, onceId: 'orren-met' },
          { type: 'relationship', npcId: 'orren', delta: { trust: 2, respect: 1 }, memory: 'orren-expedition', onceId: 'orren-expedition-memory' },
          { type: 'journal', entryId: 'orren-expedition', onceId: 'orren-expedition-journal' },
        ] },
        { id: 'ask-danger', text: 'How do I prepare for the unknown?', next: 'prepare', effects: [
          { type: 'flag', flag: 'orren-met', value: true, onceId: 'orren-met-prepare' },
          { type: 'relationship', npcId: 'orren', delta: { respect: 2 }, memory: 'orren-preparation', onceId: 'orren-prepare-memory' },
        ] },
        { id: 'leave-orren', text: 'I will make my own map.', next: 'own-map', effects: [{ type: 'flag', flag: 'orren-met', value: true, onceId: 'orren-met-own' }] },
      ],
    },
    beyond: { speaker: 'orren', text: 'A road that looked shorter on the return. I came back with fewer answers than I took. That is why I watch the forest road now.' },
    prepare: { speaker: 'orren', text: 'Learn the ground before you trust it. Leave yourself a way back. And when something watches you, do not assume it has already decided to attack.' },
    'own-map': { speaker: 'orren', text: 'Good. Just remember that an empty space on your map is not the same as an empty world.' },
    repeat: {
      speaker: 'orren', text: 'The road is still there. So are the things we do not put on maps.',
      choices: [{
        id: 'ask-road',
        text: 'Tell me what you learned by listening.',
        next: 'road-response',
        condition: (state) => (state.npcs.orren?.trust ?? 0) < 3 && state.world.flags['dialogue-effect:orren-road-listened'] !== true,
        effects: [{ type: 'relationship', npcId: 'orren', delta: { trust: 1 }, memory: 'orren-road-listened', onceId: 'orren-road-listened' }],
      }],
    },
    'road-response': { speaker: 'orren', text: 'That a warning can be care rather than fear. You came back to hear it. That is why I will trust you with the next part of the road.' },
    trusted: { speaker: 'orren', text: 'You listen before you leap. That is rarer than strength. When you are ready for the wider roads, I will tell you what I can.' },
  },
};
