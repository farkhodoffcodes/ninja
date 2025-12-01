export type Vector2 = {
  x: number;
  y: number;
};

export enum FruitType {
  Apple = 'APPLE',
  Orange = 'ORANGE',
  Watermelon = 'WATERMELON',
  Banana = 'BANANA',
  Bomb = 'BOMB',
  Golden = 'GOLDEN',
}

export interface Entity {
  id: string;
  type: FruitType;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  rotation: number;
  rotationSpeed: number;
  color: string;
  innerColor: string;
  isSliced: boolean;
  markedForDeletion: boolean;
  scale: number;
}

export interface FruitHalf extends Entity {
  angle: number; // The angle of the cut
  side: 'left' | 'right';
}

export interface Particle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export interface FloatingText {
  id: string;
  x: number;
  y: number;
  text: string;
  life: number;
  color: string;
  size: number;
}

export interface BladePoint {
  x: number;
  y: number;
  life: number;
}

export enum GameState {
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER',
}