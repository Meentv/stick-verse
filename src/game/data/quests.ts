import type { QuestDefinition } from '../quests/QuestTypes';

export const QUEST_CATALOG: Record<string, QuestDefinition> = {
  awakening: {
    id: 'awakening', title: 'The Awakening', giver: 'Eira',
    description: 'Investigate the impossible activity beneath Verdant Reach and discover what answers within you.',
    objectives: {
      speak: { description: 'Hear Eira’s warning about the forest', target: 1, flag: 'eira-first-complete' },
      investigate: { description: 'Investigate the Old Watchtower mechanism', target: 1, flag: 'watchtower-investigated' },
      signature: { description: 'Discover your Signature at the First Resonance Shrine', target: 1, flag: 'signature-awakened' },
      boss: { description: 'Confront the disturbance in Forgotten Roots', target: 1, flag: 'thornwarden-defeated' },
      conclusion: { description: 'Return to Eira and conclude The Awakening', target: 1, flag: 'awakening-concluded' },
    },
    rewards: { experience: 100, currency: 50, items: { 'travel-ration': 2 } },
  },
  'lost-field-notes': {
    id: 'lost-field-notes', title: 'The Lost Field Notes', giver: 'Eira', turnInNpc: 'eira',
    description: 'Recover Eira’s three missing notes. Some describe a place absent from every known map.',
    objectives: { notes: { description: 'Recover field notes in Havenwood, Whispering Forest and Old Watchtower', target: 3, itemId: 'field-note' } },
    rewards: { experience: 40, currency: 15, items: { 'archive-lens': 1 } },
  },
  'mira-supplies': {
    id: 'mira-supplies', title: 'Silverleaf for Mira', giver: 'Mira', turnInNpc: 'mira',
    description: 'Find three silverleaf sprigs in Whispering Forest so Mira can prepare remedies for the village.',
    objectives: { herbs: { description: 'Gather silverleaf in Whispering Forest', target: 3, itemId: 'silverleaf' } },
    rewards: { experience: 30, currency: 10, items: { 'travel-ration': 2 } },
  },
  'kael-repair': {
    id: 'kael-repair', title: 'Nearly Fixed', giver: 'Kael', turnInNpc: 'kael',
    description: 'Recover two ancient gears from Old Watchtower. Kael’s reinforcement will permanently increase maximum health.',
    objectives: { scrap: { description: 'Recover ancient gears from Old Watchtower', target: 2, itemId: 'ancient-scrap' } },
    rewards: { experience: 35, currency: 10, items: { 'kael-reinforcement': 1 }, maxHealth: 10 },
  },
};

export const JOURNAL_CATALOG: Record<string, { title: string; text: string; category: 'memory' | 'lore' | 'mystery' | 'decision' }> = {
  'watchtower-record': { title: 'The tower answers', text: 'The watchtower mechanism turned without a visible power source. Its cipher matches symbols in Eira’s oldest records.', category: 'lore' },
  'unmapped-ruin': { title: 'A place without a map', text: 'Eira’s recovered pages describe a buried ruin that does not appear on any known map. The lead is real, but its location remains unresolved.', category: 'mystery' },
  'orren-expedition': { title: 'Orren’s unfinished road', text: 'Orren returned from beyond Verdant Reach after an expedition went wrong. He knows more about the wider regions than he first admitted.', category: 'memory' },
  'mira-veyra-cost': { title: 'The cost of power', text: 'Mira believes Veyra’s effects on living creatures cannot be understood by measuring power alone.', category: 'lore' },
  'prologue-arrival': { title: 'The unfamiliar path', text: 'You arrived in Verdant Reach without a complete memory of your past. Eira was the first person to offer a way forward.', category: 'memory' },
  'quest-complete:lost-field-notes': { title: 'The notes returned', text: 'Eira received the three field notes and gave you an archive lens. The unmapped ruin is a lead, not an answer.', category: 'memory' },
  'quest-complete:kael-repair': { title: 'Nearly fixed, actually fixed', text: 'Kael used the two ancient gears to reinforce your outfit, permanently increasing maximum health by ten.', category: 'memory' },
  'quest-complete:mira-supplies': { title: 'Silverleaf delivered', text: 'Mira received the three sprigs for Havenwood’s remedies and shared her travel rations.', category: 'memory' },
  'quest-complete:awakening': { title: 'The Awakening record', text: 'Verdant Pulse answered the First Resonance, the root seals opened, and Thornwarden’s disturbance ended. Eira preserved the account as the conclusion of Verdant Reach: The Awakening.', category: 'memory' },
  'first-resonance': { title: 'The First Resonance', text: 'The shrine answered movement, a strike, and a dodge—not a bloodline or a choice made at character creation.', category: 'lore' },
  'signature-record': { title: 'Verdant Pulse', text: 'Your Signature manifested as Verdant Pulse at Resonance. Q releases a close-range pulse that costs 10 Veyra, has a cooldown, can open resonance seals, damages nearby enemies, and can interrupt a readable boss telegraph.', category: 'memory' },
  'roots-pattern': { title: 'Leaf, Stone, Star', text: 'The root inscription gives a real order: Leaf reaches, Stone endures, Star remembers. A wrong pulse resets the sequence, but the seals can always be retried.', category: 'lore' },
  'root-cache': { title: 'The moss-hidden memory', text: 'An optional Verdant Pulse opened a cache beneath the roots. Its tablet records ordinary care given to the old guardian roads.', category: 'lore' },
  'thornwarden-restored': { title: 'The guardian lowers its crown', text: 'Thornwarden was a disturbed guardian, not a simplistic evil monster. The battle ended the disturbance; the guardian lowered its thorn-crown and the roots became quiet.', category: 'memory' },
  'roots-heart': { title: 'A steady root-heart', text: 'With the disturbance ended, the roots-heart beats steadily again. The arena road back to Havenwood is open.', category: 'lore' },
  'verdant-reach-conclusion': { title: 'Verdant Reach: The Awakening — concluded', text: 'You returned to Eira after quieting Thornwarden. The chapter ends with the First Resonance understood as a lead into Aetherion’s wider mysteries, not a final explanation of the Sundering.', category: 'decision' },
};
