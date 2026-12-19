import { describe, expect, it } from 'vitest';
import { angleDiff, dist, hash, TAU, tileCenter, toDegrees, turnTo } from '../game/world/math';

describe('dist', () => {
  it('returns 0 when both points are identical', () => {
    expect(dist({ x: 3, y: 4 }, { x: 3, y: 4 })).toBe(0);
  });

  it('returns 5 for a classic 3-4-5 right triangle', () => {
    expect(dist({ x: 0, y: 0 }, { x: 3, y: 4 })).toBeCloseTo(5);
  });

  it('gives the same result regardless of argument order', () => {
    const a = { x: 1, y: 2 };
    const b = { x: 5, y: 7 };
    expect(dist(a, b)).toBeCloseTo(dist(b, a));
  });
});

describe('angleDiff', () => {
  it('returns 0 when both angles are the same', () => {
    expect(angleDiff(1, 1)).toBeCloseTo(0);
  });

  it('returns a positive value when the target is counter-clockwise of the source', () => {
    expect(angleDiff(0, Math.PI / 2)).toBeCloseTo(Math.PI / 2);
  });

  it('returns a negative value when the target is clockwise of the source', () => {
    expect(angleDiff(Math.PI / 2, 0)).toBeCloseTo(-Math.PI / 2);
  });

  it('wraps correctly when the angles straddle the ±π boundary', () => {
    expect(angleDiff(Math.PI - 0.01, -Math.PI + 0.01)).toBeCloseTo(0.02, 2);
  });

  it('never produces a magnitude greater than π (always takes the short way round)', () => {
    for (let a = -Math.PI; a <= Math.PI; a += 0.3) {
      for (let b = -Math.PI; b <= Math.PI; b += 0.3) {
        expect(Math.abs(angleDiff(a, b))).toBeLessThanOrEqual(Math.PI + 1e-9);
      }
    }
  });
});

describe('turnTo', () => {
  it('snaps to the target angle immediately when k is 1 or greater', () => {
    expect(turnTo(0, Math.PI / 4, 1)).toBeCloseTo(Math.PI / 4);
    expect(turnTo(0, Math.PI / 4, 2)).toBeCloseTo(Math.PI / 4);
  });

  it('advances by exactly k × angleDiff when k is between 0 and 1', () => {
    // diff = π/2, k = 0.5  →  result = 0 + 0.5 × π/2 = π/4
    const result = turnTo(0, Math.PI / 2, 0.5);
    expect(result).toBeCloseTo(Math.PI / 4);
  });

  it('leaves the angle unchanged when k is 0', () => {
    expect(turnTo(1.2, 2.5, 0)).toBeCloseTo(1.2);
  });
});

describe('toDegrees', () => {
  it('converts 0 radians to 0 degrees', () => {
    expect(toDegrees(0)).toBe(0);
  });

  it('converts π radians to 180 degrees', () => {
    expect(toDegrees(Math.PI)).toBeCloseTo(180);
  });

  it('converts 2π radians to 360 degrees', () => {
    expect(toDegrees(TAU)).toBeCloseTo(360);
  });
});

describe('tileCenter', () => {
  it('returns (0.5, 0.5) for tile at column 0, row 0', () => {
    expect(tileCenter(0, 0)).toEqual({ x: 0.5, y: 0.5 });
  });

  it('returns (3.5, 2.5) for tile at column 3, row 2', () => {
    expect(tileCenter(3, 2)).toEqual({ x: 3.5, y: 2.5 });
  });
});

describe('hash', () => {
  it('always produces a value in the range [0, 1)', () => {
    for (let a = 0; a < 20; a++) {
      for (let b = 0; b < 20; b++) {
        const v = hash(a, b);
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThan(1);
      }
    }
  });

  it('is deterministic — identical inputs always produce the same output', () => {
    expect(hash(7, 3)).toBe(hash(7, 3));
    expect(hash(7, 3, 2)).toBe(hash(7, 3, 2));
  });

  it('produces different outputs when inputs differ', () => {
    expect(hash(1, 2)).not.toBe(hash(2, 1));
    expect(hash(0, 0, 0)).not.toBe(hash(0, 0, 1));
  });
});
