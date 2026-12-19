import { describe, expect, it } from 'vitest';
import { PARTICLES } from '../constants/game';
import { createBurst, stepParticles } from '../game/entities/particles';

describe('createBurst', () => {
  const origin = { x: 3, y: 4 };
  const burst = createBurst(origin);

  it('creates burstCount spark particles plus one rising ring, totalling burstCount + 1', () => {
    expect(burst.length).toBe(PARTICLES.burstCount + 1);
  });

  it('spawns all spark particles at the cookie position', () => {
    const sparks = burst.filter((p) => p.kind !== 'text');
    for (const p of sparks) {
      expect(p.x).toBe(origin.x);
      expect(p.y).toBe(origin.y);
    }
  });

  it('alternates spark kinds so even-indexed particles are crumbs and odd are stars', () => {
    const sparks = burst.filter((p) => p.kind !== 'text');
    sparks.forEach((p, i) => {
      expect(p.kind).toBe(i % 2 ? 'star' : 'crumb');
    });
  });

  it('spawns exactly one ring (text) particle positioned slightly above the cookie', () => {
    const rings = burst.filter((p) => p.kind === 'text');
    expect(rings.length).toBe(1);
    expect(rings[0].y).toBeLessThan(origin.y);
  });

  it('gives every particle a positive initial life so they are visible immediately', () => {
    for (const p of burst) {
      expect(p.life).toBeGreaterThan(0);
    }
  });

  it('gives every spark particle a non-zero velocity so they fly outward', () => {
    const sparks = burst.filter((p) => p.kind !== 'text');
    for (const p of sparks) {
      const speed = Math.hypot(p.velocityX, p.velocityY);
      expect(speed).toBeGreaterThan(0);
    }
  });
});

describe('stepParticles', () => {
  it('removes a particle once its life countdown reaches zero', () => {
    const particles = [
      { x: 0, y: 0, velocityX: 0, velocityY: 0, life: 0.01, max: 1, kind: 'star' as const, rotation: 0 },
    ];
    const result = stepParticles(particles, 0.1); // dt > life
    expect(result.length).toBe(0);
  });

  it('keeps a particle in the array while it still has life remaining', () => {
    const particles = [
      { x: 0, y: 0, velocityX: 0, velocityY: 0, life: 1, max: 1, kind: 'star' as const, rotation: 0 },
    ];
    const result = stepParticles(particles, 0.1);
    expect(result.length).toBe(1);
  });

  it('advances each particle by velocity × dt in a single step', () => {
    const p = { x: 0, y: 0, velocityX: 2, velocityY: -3, life: 1, max: 1, kind: 'crumb' as const, rotation: 0 };
    stepParticles([p], 0.5);
    expect(p.x).toBeCloseTo(2 * 0.5);
    expect(p.y).toBeCloseTo(-3 * 0.5);
  });

  it('multiplies velocity by the drag constant each step so particles slow down over time', () => {
    const p = { x: 0, y: 0, velocityX: 10, velocityY: 0, life: 1, max: 1, kind: 'star' as const, rotation: 0 };
    stepParticles([p], 0.016);
    expect(p.velocityX).toBeCloseTo(10 * PARTICLES.drag);
  });

  it('returns an empty array unchanged when given no particles', () => {
    expect(stepParticles([], 0.016)).toEqual([]);
  });
});
