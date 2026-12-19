import type { MapDefinition, PlatformDefinition } from '../world/MapTypes';

const ground = (width: number, color = 0x58734d): PlatformDefinition => ({ x: width / 2, y: 500, width, height: 40, color });
const platform = (x: number, y: number, width: number, color = 0x7b8178): PlatformDefinition => ({ x, y, width, height: 24, color });

export const MAP_CATALOG: Record<string, MapDefinition> = {
  havenwood: {
    id: 'havenwood', name: 'Havenwood Village', region: 'Verdant Reach', ambient: 'havenwood', width: 1920, height: 540,
    spawns: { default: { x: 170, y: 400 }, 'from-forest': { x: 1780, y: 420 }, 'from-watchtower': { x: 1780, y: 420 } },
    platforms: [ground(1920), platform(420, 402, 180, 0x7b8178), platform(840, 380, 160, 0x7b8178)],
    npcIds: ['eira', 'kael', 'mira', 'orren'], enemyIds: [],
    exits: [{ id: 'to-whispering-forest', label: 'Whispering Forest', x: 1860, y: 420, width: 80, height: 160, targetMap: 'whispering-forest', targetSpawn: 'from-village', requiresFlag: 'awakening-started', lockedText: 'Eira should know why the forest path is unsafe.' }],
    collectibles: [{ id: 'havenwood-note', name: 'Rain-warped field note', itemId: 'field-note', x: 520, y: 360, objectiveId: 'notes', color: 0xe7d8b5 }],
    mechanisms: [], travelPoint: { id: 'havenwood-square', name: 'Havenwood Square', x: 790, y: 440 },
  },
  'whispering-forest': {
    id: 'whispering-forest', name: 'Whispering Forest', region: 'Verdant Reach', ambient: 'forest', width: 2240, height: 540,
    spawns: { default: { x: 150, y: 400 }, 'from-village': { x: 150, y: 400 }, 'from-watchtower': { x: 2080, y: 400 } },
    platforms: [ground(2240, 0x244a3a), platform(480, 410, 200, 0x58734d), platform(800, 350, 260, 0x7b8178), platform(1260, 420, 220, 0x58734d), platform(1660, 350, 260, 0x7b8178)],
    npcIds: [], enemyIds: ['moss-skitter'],
    exits: [
      { id: 'to-havenwood', label: 'Havenwood Village', x: 48, y: 420, width: 80, height: 160, targetMap: 'havenwood', targetSpawn: 'from-forest' },
      { id: 'to-watchtower', label: 'Old Watchtower', x: 2180, y: 420, width: 90, height: 160, targetMap: 'old-watchtower', targetSpawn: 'from-forest', requiresFlag: 'awakening-started', lockedText: 'The old road has not been investigated yet.' },
    ],
    collectibles: [
      { id: 'forest-note', name: 'Moss-covered field note', itemId: 'field-note', x: 910, y: 310, objectiveId: 'notes', color: 0xe7d8b5 },
      { id: 'forest-herb-1', name: 'Silverleaf', itemId: 'silverleaf', x: 530, y: 370, objectiveId: 'herbs', color: 0x78c6c2 },
      { id: 'forest-herb-2', name: 'Silverleaf', itemId: 'silverleaf', x: 1320, y: 380, objectiveId: 'herbs', color: 0x78c6c2 },
      { id: 'forest-herb-3', name: 'Silverleaf', itemId: 'silverleaf', x: 1710, y: 310, objectiveId: 'herbs', color: 0x78c6c2 },
    ],
    mechanisms: [{ id: 'forest-signal', name: 'Half-buried resonance signal', x: 1100, y: 430, flag: 'forest-encounter-awake', notification: 'A moss-backed shape answers the signal. Its attack is telegraphed with !.', enemyId: 'moss-skitter' }],
    travelPoint: { id: 'forest-waystone', name: 'Forest Waystone', x: 230, y: 440 },
  },
  'old-watchtower': {
    id: 'old-watchtower', name: 'Old Watchtower', region: 'Verdant Reach', ambient: 'watchtower', width: 1600, height: 540,
    spawns: { default: { x: 150, y: 400 }, 'from-forest': { x: 150, y: 400 }, 'from-shrine': { x: 1420, y: 400 } },
    platforms: [ground(1600, 0x7b8178), platform(450, 410, 190), platform(760, 340, 260), platform(1130, 410, 210)],
    npcIds: [], enemyIds: [],
    exits: [
      { id: 'to-forest', label: 'Whispering Forest', x: 45, y: 420, width: 80, height: 160, targetMap: 'whispering-forest', targetSpawn: 'from-watchtower' },
      { id: 'to-shrine', label: 'First Resonance Shrine', x: 1510, y: 420, width: 80, height: 160, targetMap: 'first-resonance-shrine', targetSpawn: 'from-watchtower', requiresFlag: 'watchtower-investigated', lockedText: 'The watchtower cipher has not revealed the shrine road.' },
    ],
    collectibles: [
      { id: 'watchtower-note', name: 'Watchtower field note', itemId: 'field-note', x: 840, y: 300, objectiveId: 'notes', color: 0xe7d8b5 },
      { id: 'watchtower-scrap-1', name: 'Ancient gear', itemId: 'ancient-scrap', x: 500, y: 370, objectiveId: 'scrap', color: 0xb99b5f },
      { id: 'watchtower-scrap-2', name: 'Ancient gear', itemId: 'ancient-scrap', x: 1180, y: 370, objectiveId: 'scrap', color: 0xb99b5f },
    ],
    mechanisms: [{ id: 'watchtower-mechanism', name: 'Resonant watchtower mechanism', x: 1340, y: 430, flag: 'watchtower-investigated', notification: 'The old watchtower answers. A new journal record has been added.', objective: { questId: 'awakening', objectiveId: 'investigate', amount: 1 }, journalEntry: 'watchtower-record', experience: 20 }],
    travelPoint: { id: 'watchtower-waystone', name: 'Watchtower Waystone', x: 250, y: 440 },
  },
  'first-resonance-shrine': {
    id: 'first-resonance-shrine', name: 'First Resonance Shrine', region: 'Verdant Reach', ambient: 'shrine', width: 2000, height: 540,
    spawns: { default: { x: 140, y: 400 }, 'from-watchtower': { x: 140, y: 400 }, 'from-roots': { x: 1840, y: 400 } },
    platforms: [ground(2000, 0x405c55), platform(1020, 385, 180, 0x667d78)], npcIds: [], enemyIds: [],
    exits: [
      { id: 'to-watchtower', label: 'Old Watchtower', x: 48, y: 420, width: 80, height: 160, targetMap: 'old-watchtower', targetSpawn: 'from-shrine' },
      { id: 'to-roots', label: 'Forgotten Roots', x: 1910, y: 420, width: 90, height: 160, targetMap: 'forgotten-roots', targetSpawn: 'from-shrine', requiresFlag: 'shrine-seal-open', lockedText: 'A resonance seal holds the root road. Verdant Pulse (Q) can answer it.' },
    ],
    collectibles: [],
    mechanisms: [
      { id: 'shrine-intro', name: 'First Resonance', x: 330, y: 430, flag: 'shrine-tutorial-started', dialogueId: 'shrine-intro', journalEntry: 'first-resonance', notification: 'The shrine answers your movement. Complete its three-part resonance trial.' },
      { id: 'shrine-heart', name: 'Resonance Heart', x: 1450, y: 430, flag: 'signature-awakened', requiresFlag: 'shrine-tutorial-complete', lockedText: 'The heart is silent. Complete the movement, attack, and dodge resonances first.', signature: 'verdant-pulse', objective: { questId: 'awakening', objectiveId: 'signature', amount: 1 }, journalEntry: 'signature-record', dialogueId: 'shrine-awakening', notification: 'Verdant Pulse awakens. Press Q to release a measured pulse; it costs Veyra and has a cooldown.' },
    ],
    trials: [
      { id: 'movement-resonance', action: 'jump', instruction: 'Jump inside the movement ring (Space).', x: 600, y: 452, radius: 95, flag: 'trial-movement', requiresFlag: 'shrine-tutorial-started' },
      { id: 'attack-resonance', action: 'attack', instruction: 'Strike inside the attack ring (J).', x: 900, y: 452, radius: 95, flag: 'trial-attack', requiresFlag: 'trial-movement' },
      { id: 'dodge-resonance', action: 'dodge', instruction: 'Dodge inside the final ring (L).', x: 1200, y: 452, radius: 95, flag: 'trial-dodge', requiresFlag: 'trial-attack' },
    ],
    resonanceSeals: [{ id: 'shrine-road-seal', name: 'Root-road resonance seal', x: 1700, y: 440, flag: 'shrine-seal-open', requiredAbility: 'veyra-pulse', requiresFlag: 'signature-awakened', notification: 'The seal opens. The road to Forgotten Roots is clear.' }],
    travelPoint: { id: 'shrine-waystone', name: 'Resonance Waystone', x: 220, y: 440, requiresFlag: 'signature-awakened' },
  },
  'forgotten-roots': {
    id: 'forgotten-roots', name: 'Forgotten Roots', region: 'Verdant Reach', ambient: 'roots', width: 2400, height: 540,
    spawns: { default: { x: 140, y: 400 }, 'from-shrine': { x: 140, y: 400 }, 'from-arena': { x: 2240, y: 400 }, checkpoint: { x: 430, y: 400 } },
    platforms: [ground(2400, 0x3f4b3d), platform(1000, 380, 180, 0x596553), platform(1900, 390, 190, 0x596553)], npcIds: [], enemyIds: ['root-skitter'],
    exits: [
      { id: 'to-shrine', label: 'First Resonance Shrine', x: 48, y: 420, width: 80, height: 160, targetMap: 'first-resonance-shrine', targetSpawn: 'from-roots' },
      { id: 'to-arena', label: 'Thornwarden Arena', x: 2290, y: 420, width: 90, height: 160, targetMap: 'thornwarden-arena', targetSpawn: 'from-roots', requiresFlags: ['root-seal-leaf', 'root-seal-stone', 'root-seal-star'], lockedText: 'Three root seals bind the arena. Read the inscription and answer Leaf, Stone, then Star with Q.' },
    ],
    collectibles: [],
    mechanisms: [
      { id: 'roots-inscription', name: 'Root-memory inscription', x: 300, y: 430, flag: 'roots-inscription-read', journalEntry: 'roots-pattern', notification: 'The inscription reads: “Leaf reaches, Stone endures, Star remembers.” Answer the seals in that order.' },
      { id: 'roots-checkpoint', name: 'Rootbound sanctuary', x: 430, y: 430, flag: 'checkpoint:forgotten-roots', checkpoint: true, notification: 'Sanctuary recorded. Health and Veyra restored; knockout will return you here.' },
    ],
    resonanceSeals: [
      { id: 'root-seal-leaf', name: 'Leaf seal', x: 800, y: 440, flag: 'root-seal-leaf', requiredAbility: 'veyra-pulse', requiresFlag: 'roots-inscription-read', sequenceGroup: 'roots-pattern', sequenceIndex: 1, notification: 'Leaf reaches. The first root seal opens.' },
      { id: 'root-seal-stone', name: 'Stone seal', x: 1100, y: 440, flag: 'root-seal-stone', requiredAbility: 'veyra-pulse', requiresFlag: 'roots-inscription-read', sequenceGroup: 'roots-pattern', sequenceIndex: 2, notification: 'Stone endures. The second root seal opens.' },
      { id: 'root-seal-star', name: 'Star seal', x: 1400, y: 440, flag: 'root-seal-star', requiredAbility: 'veyra-pulse', requiresFlag: 'roots-inscription-read', sequenceGroup: 'roots-pattern', sequenceIndex: 3, notification: 'Star remembers. The arena road opens.' },
      { id: 'root-cache-seal', name: 'Moss-hidden root cache', x: 1990, y: 350, flag: 'root-cache-open', requiredAbility: 'veyra-pulse', journalEntry: 'root-cache', experience: 15, rewardItem: 'root-memory-tablet', notification: 'An optional root cache opens. Its memory tablet is yours.' },
    ],
    travelPoint: { id: 'roots-waystone', name: 'Roots Waystone', x: 200, y: 440 },
  },
  'thornwarden-arena': {
    id: 'thornwarden-arena', name: 'Thornwarden Arena', region: 'Verdant Reach', ambient: 'arena', width: 1400, height: 540,
    spawns: { default: { x: 150, y: 400 }, 'from-roots': { x: 150, y: 400 }, checkpoint: { x: 350, y: 400 } }, bossId: 'thornwarden',
    platforms: [ground(1400, 0x4b4f42), platform(1060, 385, 180, 0x65705b)], npcIds: [], enemyIds: [],
    exits: [
      { id: 'to-roots', label: 'Forgotten Roots', x: 45, y: 420, width: 80, height: 160, targetMap: 'forgotten-roots', targetSpawn: 'from-arena' },
      { id: 'to-havenwood', label: 'Return to Havenwood', x: 1320, y: 420, width: 80, height: 160, targetMap: 'havenwood', targetSpawn: 'from-forest', requiresFlag: 'thornwarden-defeated', lockedText: 'The disturbed guardian still blocks the return road.' },
    ],
    collectibles: [],
    mechanisms: [
      { id: 'arena-checkpoint', name: 'Guardian sanctuary', x: 350, y: 430, flag: 'checkpoint:thornwarden-arena', checkpoint: true, notification: 'Guardian sanctuary recorded. Health and Veyra restored.' },
      { id: 'thornwarden-presence', name: 'Disturbed Thornwarden', x: 600, y: 430, flag: 'thornwarden-awake', requiresFlag: 'signature-awakened', lockedText: 'The guardian does not answer yet.', bossId: 'thornwarden', dialogueId: 'thornwarden-intro', notification: 'Thornwarden rises. Watch its attack name and ! telegraph; recover openings and timed Pulses interrupt it.' },
      { id: 'roots-heart', name: 'Quieted roots-heart', x: 1120, y: 430, flag: 'roots-heart-restored', requiresFlag: 'thornwarden-defeated', lockedText: 'The roots-heart is still bound by the disturbance.', journalEntry: 'roots-heart', experience: 30, notification: 'The roots-heart beats steadily again. Thornwarden is at peace; return to Eira.' },
    ],
    travelPoint: { id: 'arena-waystone', name: 'Guardian Waystone', x: 180, y: 440, requiresFlag: 'checkpoint:thornwarden-arena' },
  },
};

export function getMap(mapId: string): MapDefinition {
  const map = MAP_CATALOG[mapId];
  if (!map) throw new Error(`Unknown map ID: ${mapId}`);
  return map;
}
