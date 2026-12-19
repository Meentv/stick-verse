export interface ScheduleEntry {
  from: number;
  to: number;
  x: number;
  y: number;
  activity: string;
}

export interface NPCDefinition {
  id: string;
  name: string;
  role: string;
  color: number;
  cssColor: string;
  mapId: string;
  schedules: ScheduleEntry[];
  dialogueId: string;
}

const schedule = (entries: [number, number, number, string][]): ScheduleEntry[] => entries.map(([from, to, x, activity]) => ({ from, to, x, y: 452, activity }));

/** Important NPCs share a data-driven schedule system rather than hardcoded scene behaviour. */
export const NPC_CATALOG: Record<string, NPCDefinition> = {
  eira: {
    id: 'eira', name: 'Eira', role: 'Ruins researcher', color: 0x58a6a6, cssColor: '#58a6a6', mapId: 'havenwood', dialogueId: 'eira-main',
    schedules: schedule([
      [0, 7 * 60 + 30, 314, 'Reading at home'],
      [7 * 60 + 30, 12 * 60, 620, 'Studying old records'],
      [12 * 60, 13 * 60, 790, 'Taking lunch in the square'],
      [13 * 60, 18 * 60, 1030, 'Surveying the watchtower road'],
      [18 * 60, 22 * 60, 460, 'Walking through the village'],
      [22 * 60, 24 * 60, 314, 'Reading at home'],
    ]),
  },
  kael: {
    id: 'kael', name: 'Kael', role: 'Village mechanic', color: 0xb97b3f, cssColor: '#b97b3f', mapId: 'havenwood', dialogueId: 'kael-main',
    schedules: schedule([
      [0, 8 * 60, 1110, 'Sleeping beside the workshop'],
      [8 * 60, 12 * 60, 1110, 'Repairing mechanisms'],
      [12 * 60, 13 * 60, 850, 'Eating lunch'],
      [13 * 60, 19 * 60, 1110, 'Repairing mechanisms'],
      [19 * 60, 24 * 60, 1180, 'Closing the workshop'],
    ]),
  },
  mira: {
    id: 'mira', name: 'Mira', role: 'Village healer', color: 0x8aa67b, cssColor: '#8aa67b', mapId: 'havenwood', dialogueId: 'mira-main',
    schedules: schedule([
      [0, 7 * 60, 1370, 'Resting at the infirmary'],
      [7 * 60, 12 * 60, 1370, 'Tending the healing garden'],
      [12 * 60, 14 * 60, 1240, 'Visiting villagers'],
      [14 * 60, 20 * 60, 1370, 'Tending the healing garden'],
      [20 * 60, 24 * 60, 1370, 'Preparing remedies'],
    ]),
  },
  orren: {
    id: 'orren', name: 'Orren', role: 'Former explorer', color: 0x7b8178, cssColor: '#7b8178', mapId: 'havenwood', dialogueId: 'orren-main',
    schedules: schedule([
      [0, 6 * 60, 1570, 'Resting at the old lodge'],
      [6 * 60, 10 * 60, 1640, 'Watching the forest road'],
      [10 * 60, 16 * 60, 1510, 'Mapping optional paths'],
      [16 * 60, 21 * 60, 1640, 'Watching the forest road'],
      [21 * 60, 24 * 60, 1570, 'Resting at the old lodge'],
    ]),
  },
};

export function npcPositionAtTime(npc: NPCDefinition, minutes: number, fallback: { x: number; y: number }): ScheduleEntry | { x: number; y: number; activity: string } {
  const normalized = ((minutes % 1440) + 1440) % 1440;
  return npc.schedules.find((entry) => normalized >= entry.from && normalized < entry.to) ?? { ...fallback, activity: 'Somewhere in Havenwood' };
}
