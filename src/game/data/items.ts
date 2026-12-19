export interface ItemDefinition {
  name: string;
  description: string;
}

/** Shared display and validation metadata; possession does not imply a consumable action. */
export const ITEM_CATALOG = {
  'travel-ration': { name: 'Travel ration', description: 'A packed meal for the road. Consumable use is not implemented.' },
  'traveler-outfit': { name: 'Traveler outfit', description: 'Sturdy clothes for the Verdant Reach.' },
  'training-blade': { name: 'Training blade', description: 'A basic weapon used by light and heavy attacks.' },
  'acolyte-staff': { name: 'Acolyte staff', description: 'A basic weapon; it does not grant a Signature ability.' },
  'field-note': { name: 'Eira’s field note', description: 'A rain-warped record of the disappearing signals.' },
  silverleaf: { name: 'Silverleaf sprig', description: 'A forest herb requested by Mira.' },
  'ancient-scrap': { name: 'Ancient gear', description: 'A mechanism component requested by Kael.' },
  'archive-lens': { name: 'Archive lens', description: 'A reward for recovering Eira’s field notes.' },
  'kael-reinforcement': { name: 'Kael’s reinforcement', description: 'A fitting that permanently reinforces maximum health.' },
  'skitter-fang': { name: 'Skitter fang', description: 'A trophy from a skitter; no consumable use is implemented.' },
  'heartroot-seed': { name: 'Heartroot seed', description: 'A quiet seed received when Thornwarden’s disturbance ended. It has no consumable action yet.' },
  'root-memory-tablet': { name: 'Root-memory tablet', description: 'An optional lore record recovered from the moss-hidden root cache.' },
} satisfies Record<string, ItemDefinition>;

export function itemDisplayName(id: string): string {
  return ITEM_CATALOG[id as keyof typeof ITEM_CATALOG]?.name ?? id.replaceAll('-', ' ');
}
