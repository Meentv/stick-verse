import type { DialogueDefinition } from '../../dialogue/DialogueTypes';
import { eiraDialogue } from './eira';
import { kaelDialogue } from './kael';
import { miraDialogue } from './mira';
import { orrenDialogue } from './orren';
import { shrineAwakeningDialogue, shrineIntroDialogue } from './shrine';
import { thornwardenDialogue } from './thornwarden';

export const DIALOGUE_CATALOG: Record<string, DialogueDefinition> = {
  'eira-main': eiraDialogue,
  'kael-main': kaelDialogue,
  'mira-main': miraDialogue,
  'orren-main': orrenDialogue,
  'shrine-intro': shrineIntroDialogue,
  'shrine-awakening': shrineAwakeningDialogue,
  'thornwarden-intro': thornwardenDialogue,
};

export function getDialogue(dialogueId: string): DialogueDefinition {
  const dialogue = DIALOGUE_CATALOG[dialogueId];
  if (!dialogue) throw new Error(`Unknown dialogue ID: ${dialogueId}`);
  return dialogue;
}
