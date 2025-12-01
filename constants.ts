import { FruitType } from './types';

export const GRAVITY = 0.15; // Reduced gravity for slower fall
export const BLADE_LIFE = 10; // Frames a blade point persists
export const BLADE_WIDTH = 8;
export const BLADE_COLOR = '#ffffff';

export const SPAWN_RATE_INITIAL = 40; // Frames between spawns (Faster initial spawn)
export const MIN_SPAWN_RATE = 10; // Max spawn speed

export const FRUIT_CONFIG = {
  [FruitType.Apple]: { color: '#ef4444', innerColor: '#fca5a5', radius: 30, score: 1 },
  [FruitType.Orange]: { color: '#f97316', innerColor: '#fdba74', radius: 30, score: 1 },
  [FruitType.Watermelon]: { color: '#16a34a', innerColor: '#ef4444', radius: 40, score: 1 },
  [FruitType.Banana]: { color: '#eab308', innerColor: '#fef08a', radius: 35, score: 1 },
  [FruitType.Bomb]: { color: '#1f2937', innerColor: '#ef4444', radius: 40, score: 0 },
  [FruitType.Golden]: { color: '#fbbf24', innerColor: '#fffbeb', radius: 25, score: 5 },
};

export const PARTICLE_COLORS = {
  JUICE: ['#ef4444', '#f97316', '#16a34a', '#eab308', '#ffffff'],
  EXPLOSION: ['#ef4444', '#7f1d1d', '#000000'],
};
