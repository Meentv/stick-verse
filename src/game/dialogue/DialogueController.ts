import type { GameBridge } from '../core/GameBridge';
import type { GameCommand } from '../core/RuntimeTypes';
import { NPC_CATALOG } from '../data/npcs';
import { getDialogue } from '../data/dialogue';
import type { GameSession } from '../state/GameSession';
import type { DialogueDefinition, DialogueNode } from './DialogueTypes';
import { applyDialogueEffects } from './DialogueSystem';

/** Controls conversation flow; writing and conditions remain in dialogue data files. */
export class DialogueController {
  private definition: DialogueDefinition | null = null;
  private node: DialogueNode | null = null;

  constructor(private readonly bridge: GameBridge, private readonly session: GameSession) {}

  get active(): boolean {
    return this.definition !== null;
  }

  start(dialogueId: string): void {
    const state = this.requireState();
    this.definition = getDialogue(dialogueId);
    this.showNode(this.definition.start(state));
  }

  handleCommand(command: GameCommand): boolean {
    if (!this.active) return false;
    if (command.type === 'dialogue-close') this.close();
    else if (command.type === 'dialogue-advance') this.advance();
    else if (command.type === 'dialogue-choice') this.choose(command.choiceId);
    else return false;
    return true;
  }

  close(): void {
    this.definition = null;
    this.node = null;
    this.bridge.update({ dialogue: null });
  }

  private advance(): void {
    if (!this.node) return;
    const state = this.requireState();
    const availableChoices = (this.node.choices ?? []).filter((choice) => choice.condition?.(state) ?? true);
    if (availableChoices.length > 0) return;
    if (this.node.next) this.showNode(this.node.next);
    else this.close();
  }

  private choose(choiceId: string): void {
    if (!this.node) return;
    const state = this.requireState();
    const choice = this.node.choices?.find((entry) => entry.id === choiceId && (entry.condition?.(state) ?? true));
    if (!choice) return;
    const messages = this.apply(choice.effects);
    if (choice.next) this.showNode(choice.next);
    else this.close();
    if (messages.length > 0) this.session.report(messages.join(' '));
  }

  private showNode(nodeId: string): void {
    if (!this.definition) return;
    const node = this.definition.nodes[nodeId];
    if (!node) {
      this.close();
      throw new Error(`Dialogue ${this.definition.id} references missing node ${nodeId}.`);
    }
    this.node = node;
    const messages = this.apply(node.effects);
    const state = this.requireState();
    const speaker = NPC_CATALOG[node.speaker];
    const choices = (node.choices ?? []).filter((choice) => choice.condition?.(state) ?? true);
    this.bridge.update({
      dialogue: {
        dialogueId: this.definition.id,
        nodeId,
        speaker: speaker?.name ?? node.speaker,
        role: speaker?.role ?? node.role ?? 'Traveller',
        text: node.text,
        portrait: node.speaker,
        choices: choices.map((choice) => ({ id: choice.id, text: choice.text })),
        canContinue: choices.length === 0,
      },
    });
    if (messages.length > 0) this.session.report(messages.join(' '));
  }

  private apply(effects: Parameters<typeof applyDialogueEffects>[1]): string[] {
    if (!effects?.length) return [];
    let messages: string[] = [];
    this.session.update((draft) => {
      messages = applyDialogueEffects(draft, effects);
    });
    return messages;
  }

  private requireState() {
    const state = this.session.getSnapshot().state;
    if (!state) throw new Error('Dialogue requires an active game session.');
    return state;
  }
}
