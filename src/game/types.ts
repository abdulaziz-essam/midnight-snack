export interface Vec {
  x: number;
  y: number;
}

export type Mode = 'intro' | 'play' | 'won' | 'lost';
export type GuardState = 'patrol' | 'chase' | 'search';
export type BossPhase = 'sweep' | 'windup' | 'charge' | 'stunned' | 'dead';
export type GameEvent = 'unplugged' | 'loaded' | 'started' | 'hud' | 'pickup' | 'unlocked' | 'spotted' | 'won' | 'lost';

export interface Level {
  name: string;
  map: string[];
  guards: [row: number, col: number][][];
  boss?: [row: number, col: number];
}

export interface Actor extends Vec {
  angle: number;
  targetAngle?: number;
}

export interface Player extends Actor {
  facingX: number;
  path: Vec[];
}

export interface Guard extends Actor {
  waypoints: Vec[];
  waypointIndex: number;
  route: Vec[];
  state: GuardState;
  wait: number;
  baseAngle: number;
  repathTimer: number;
  lostTimer: number;
  lastKnownPos: Vec | null;
}

export interface Cookie extends Vec {
  collected: boolean;
}

export interface Particle extends Vec {
  velocityX: number;
  velocityY: number;
  life: number;
  max: number;
  kind: 'star' | 'crumb' | 'text';
  rotation: number;
}

export interface Boss extends Actor {
  phase: BossPhase;
  timer: number;
  sightTime: number;
  chargeX: number;
  chargeY: number;
  travelled: number;
  socket: Vec;
}
