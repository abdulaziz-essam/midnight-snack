import { PARTICLES } from '../../constants/game';
import { TAU } from '../world/math';
import type { Particle, Vec } from '../types';

export const createBurst = (at: Vec): Particle[] => {
  const sparks: Particle[] = Array.from({ length: PARTICLES.burstCount }, (_, i) => {
    const angle = (i / PARTICLES.burstCount) * TAU + Math.random() * 0.3;
    const speed = PARTICLES.burstSpeed + Math.random() * PARTICLES.burstSpeedJitter;
    return {
      x: at.x,
      y: at.y,
      velocityX: Math.cos(angle) * speed,
      velocityY: Math.sin(angle) * speed,
      life: PARTICLES.sparkLife,
      max: PARTICLES.sparkLife,
      kind: i % 2 ? 'star' : 'crumb',
      rotation: Math.random() * TAU,
    };
  });
  const ring: Particle = {
    x: at.x,
    y: at.y - 0.4,
    velocityX: 0,
    velocityY: -PARTICLES.ringRise,
    life: PARTICLES.ringLife,
    max: PARTICLES.ringLife,
    kind: 'text',
    rotation: 0,
  };
  return [...sparks, ring];
};

export const stepParticles = (particles: Particle[], dt: number): Particle[] => {
  const alive = particles.filter((p) => (p.life -= dt) > 0);
  for (const p of alive) {
    p.x += p.velocityX * dt;
    p.y += p.velocityY * dt;
    p.velocityX *= PARTICLES.drag;
    p.velocityY *= PARTICLES.drag;
  }
  return alive;
};
