export const PLAYER_SPEED = 3.3;
export const PATROL_SPEED = 1.7;
export const CHASE_SPEED = 2.75;
export const TURN_RATE = 12;

export const BODY_RADIUS = 0.27;
export const PICKUP_RADIUS = 0.45;
export const EXIT_RADIUS = 0.45;
export const CATCH_RADIUS = 0.6;

export const VIEW_RANGE = 3.6;
export const VIEW_HALF_ANGLE = 0.62;
export const TOUCH_SIGHT_RANGE = 0.9;
export const LINE_OF_SIGHT_STEP = 0.08;

export const GUARD = {
  startWait: 1.6,
  patrolPause: 1.1,
  searchTime: 1.6,
  repathInterval: 0.3,
  loseTime: 3,
  patrolLook: { speed: 2.4, arc: 0.9, rate: 4 },
  searchLook: { speed: 4, arc: 1.3, rate: 5 },
} as const;

export const PATH = {
  minStep: 0.15,
  pointSpacing: 0.3,
  maxPoints: 800,
} as const;

export const INPUT = {
  nearPlayerRadius: 1.6,
  dragThreshold: 0.5,
} as const;

export const PLAYER_START_ANGLE = -Math.PI / 2;
export const HAPPY_DURATION = 0.8;
export const MAX_FRAME_DT = 0.05;

export const PARTICLES = {
  burstCount: 8,
  burstSpeed: 1.7,
  burstSpeedJitter: 1.2,
  sparkLife: 0.95,
  ringLife: 1.4,
  ringRise: 0.8,
  drag: 0.94,
} as const;

export const STARS = {
  max: 3,
  goodSpottedLimit: 2,
} as const;

export const BOSS = {
  radius: 0.8,
  touchRadius: 0.78,
  range: 5.4,
  halfAngle: 0.5,
  sweepRate: 0.6,
  speedUp: 0.5,
  firstSweep: 5,
  sweepDuration: 6.5,
  windup: 1.1,
  chargeSpeed: 5,
  chargeMax: 8,
  stunTime: 2.8,
  sightLimit: 0.7,
  plugRadius: 0.6,
} as const;
