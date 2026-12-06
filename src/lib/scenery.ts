export type SceneryId = 'cafe' | 'sakura' | 'night' | 'forest';

export interface Scenery {
  id: SceneryId;
  name: string;
  emoji: string;
}

export const SCENERIES: Scenery[] = [
  { id: 'cafe', name: 'Rainy Cozy Cafe', emoji: '☕' },
  { id: 'sakura', name: 'Cherry Blossom Sunset', emoji: '🌸' },
  { id: 'night', name: 'Starry Night Library', emoji: '🌙' },
  { id: 'forest', name: 'Misty Forest Cabin', emoji: '🌲' },
];
