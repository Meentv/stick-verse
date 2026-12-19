import type { DialogueDefinition } from '../../dialogue/DialogueTypes';

export const shrineIntroDialogue: DialogueDefinition = {
  id: 'shrine-intro', npcId: 'first-resonance-shrine',
  start: (state) => state.world.flags['signature-awakened'] === true ? 'awakened' : state.world.flags['shrine-tutorial-started'] === true ? 'trial' : 'arrival',
  nodes: {
    arrival: { speaker: 'First Resonance', role: 'Veyra phenomenon', text: 'The stone brightens when you move. It does not ask your name, appearance, or starting weapon. Three answers will teach it how you play.', next: 'begin' },
    begin: { speaker: 'First Resonance', role: 'Veyra phenomenon', text: 'Jump in the first ring, strike in the second, and dodge in the third. Return to the heart when all three resonances are complete.', next: 'limit' },
    limit: { speaker: 'First Resonance', role: 'Veyra phenomenon', text: 'This is a tutorial, not a grant of unlimited power. Watch the trial indicator; each action must happen inside its own ring.' },
    trial: { speaker: 'First Resonance', role: 'Veyra phenomenon', text: 'Follow the current trial instruction. Movement, attack, and dodge must each be performed for real inside the matching ring.' },
    awakened: { speaker: 'First Resonance', role: 'Veyra phenomenon', text: 'Verdant Pulse is awake at Resonance. Q releases it near seals and enemies. Its Veyra cost, cooldown, and regeneration delay are real limits.' },
  },
};

export const shrineAwakeningDialogue: DialogueDefinition = {
  id: 'shrine-awakening', npcId: 'first-resonance-shrine',
  start: () => 'manifest',
  nodes: {
    manifest: { speaker: 'Verdant Pulse', role: 'Signature · Resonance', text: 'Your separate answers join into one pattern. Green lines race through the shrine and settle around your hand: Verdant Pulse has manifested through play.', next: 'explain' },
    explain: { speaker: 'Verdant Pulse', role: 'Signature · Resonance', text: 'Press Q to release a close-range pulse. It answers resonance seals, damages nearby enemies, and can interrupt a boss telegraph. Each release costs 10 Veyra and has a cooldown.', next: 'limit' },
    limit: { speaker: 'Verdant Pulse', role: 'Signature · Resonance', text: 'Veyra regenerates only after a short delay. The pulse grants no invincibility. Beyond the eastern seal, the root road is open.' },
  },
};
