
export enum GameStatus {
  START = 'START',
  PLAYING = 'PLAYING',
  REVIVING = 'REVIVING',
  GAME_OVER = 'GAME_OVER'
}

export interface MathQuestion {
  id: string;
  question: string;
  answer: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface DinoState {
  y: number;
  dy: number;
  isJumping: boolean;
  isDucking: boolean;
  animFrame: number;
}

export interface Obstacle {
  id: number;
  x: number;
  type: 'cactus';
  height: number;
  width: number;
  segments: number;
}

export interface Cloud {
  id: number;
  x: number;
  y: number;
  z: number;
  speed: number;
}
