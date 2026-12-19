export type InteractionKind = 'npc' | 'exit' | 'collectible' | 'mechanism' | 'travel' | 'seal';

export interface InteractionTarget {
  id: string;
  kind: InteractionKind;
  label: string;
  x: number;
  y: number;
  radius?: number;
}

export function findNearestInteraction(x: number, y: number, targets: InteractionTarget[]): InteractionTarget | null {
  let nearest: InteractionTarget | null = null;
  let nearestDistance = Number.POSITIVE_INFINITY;
  for (const target of targets) {
    const dx = x - target.x;
    const dy = (y - target.y) * 0.75;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance <= (target.radius ?? 88) && distance < nearestDistance) {
      nearest = target;
      nearestDistance = distance;
    }
  }
  return nearest;
}
