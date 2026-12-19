import type { Vec } from '../types';

export const TAU = Math.PI * 2;

export const dist = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);

export const angleDiff = (a: number, b: number) => ((b - a + Math.PI * 3) % TAU) - Math.PI;

export const turnTo = (a: number, b: number, k: number) => a + angleDiff(a, b) * Math.min(1, k);

export const toDegrees = (radians: number) => (radians * 180) / Math.PI;

export const tileCenter = (col: number, row: number): Vec => ({ x: col + 0.5, y: row + 0.5 });

export const hash = (a: number, b: number, k = 0) => {
  const s = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
