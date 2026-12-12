export const VOLUME = {
  pickup: 0.7,
  unlock: 0.9,
  spotted: 0.9,
  caught: 1,
  escape: 0.9,
  step: 0.45,
} as const;

export const FOOTSTEP_INTERVAL = 0.27;

export const HEARTBEAT = {
  range: 3.8,
  minVolume: 0.35,
  volumeBoost: 0.65,
  slowestInterval: 1.1,
  speedUp: 0.65,
} as const;

export const CREAK = {
  firstDelay: 4,
  minInterval: 7,
  intervalJitter: 9,
  minVolume: 0.35,
  volumeJitter: 0.3,
} as const;
