export interface Vec {
  x: number;
  y: number;
}

export type Mode = 'intro' | 'play' | 'won' | 'lost';
export type GuardState = 'patrol' | 'chase' | 'search';
export type GameEvent = 'loaded' | 'started' | 'hud' | 'pickup' | 'unlocked' | 'spotted' | 'won' | 'lost';

export interface Level {
  name: string;
  map: string[];
  guards: [row: number, col: number][][];
}

export interface Actor extends Vec {
  a: number;
  ta?: number;
}

export interface Player extends Actor {
  fx: number;
  path: Vec[];
}

export interface Guard extends Actor {
  wps: Vec[];
  wi: number;
  route: Vec[];
  state: GuardState;
  wait: number;
  baseA: number;
  repath: number;
  lost: number;
  last: Vec | null;
}

export interface Cookie extends Vec {
  got: boolean;
}

export interface Particle extends Vec {
  vx: number;
  vy: number;
  life: number;
  max: number;
  kind: 'star' | 'crumb' | 'text';
  rot: number;
}
