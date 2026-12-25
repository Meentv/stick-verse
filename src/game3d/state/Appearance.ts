export interface Appearance {
  name: string;
  title: string;
  skinColor: string;
  hairColor: string;
  eyeColor: string;
  outfitColor: string;
  trouserColor: string;
  bootColor: string;
  gloveColor: string;
  hairStyle: 'crop' | 'wave' | 'tie' | 'cloud';
  bodyPreset: 'balanced' | 'tall' | 'compact';
  headShape: 'round' | 'angular' | 'soft';
  facialStructure: 'soft' | 'defined' | 'sharp';
  eyeShape: 'round' | 'sharp' | 'calm';
  eyebrows: 'neutral' | 'raised' | 'stern';
  mouth: 'neutral' | 'smile' | 'firm';
  accessory: 'none' | 'headband' | 'scarf' | 'earring' | 'necklace';
  hairAccessory: 'none' | 'clip' | 'beads';
  marking: 'none' | 'stripe' | 'freckles' | 'scar';
  outfitStyle: 'traveler' | 'jacket' | 'cloak' | 'armor';
  cosmeticEffect: 'none' | 'motes' | 'embers' | 'ripples';
  startingWeapon: 'training-blade' | 'unarmed' | 'acolyte-staff';
}

export const APPEARANCE_OPTIONS: Record<string, readonly string[]> = {
  hairStyle: ['crop', 'wave', 'tie', 'cloud'],
  bodyPreset: ['balanced', 'tall', 'compact'],
  headShape: ['round', 'angular', 'soft'],
  facialStructure: ['soft', 'defined', 'sharp'],
  eyeShape: ['round', 'sharp', 'calm'],
  eyebrows: ['neutral', 'raised', 'stern'],
  mouth: ['neutral', 'smile', 'firm'],
  accessory: ['none', 'headband', 'scarf', 'earring', 'necklace'],
  hairAccessory: ['none', 'clip', 'beads'],
  marking: ['none', 'stripe', 'freckles', 'scar'],
  outfitStyle: ['traveler', 'jacket', 'cloak', 'armor'],
  cosmeticEffect: ['none', 'motes', 'embers', 'ripples'],
  startingWeapon: ['training-blade', 'unarmed', 'acolyte-staff'],
};

export function createDefaultAppearance(): Appearance {
  return {
    name: 'Prototype Traveller',
    title: '',
    skinColor: '#e7d8b5',
    hairColor: '#24232b',
    eyeColor: '#17283d',
    outfitColor: '#58a6a6',
    trouserColor: '#40566b',
    bootColor: '#4b342b',
    gloveColor: '#e7d8b5',
    hairStyle: 'crop',
    bodyPreset: 'balanced',
    headShape: 'round',
    facialStructure: 'defined',
    eyeShape: 'round',
    eyebrows: 'neutral',
    mouth: 'neutral',
    accessory: 'none',
    hairAccessory: 'none',
    marking: 'none',
    outfitStyle: 'traveler',
    cosmeticEffect: 'none',
    startingWeapon: 'training-blade',
  };
}
