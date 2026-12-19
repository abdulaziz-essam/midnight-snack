import { TURN_RATE } from '../../constants/game';
import { turnTo } from './math';
import type { Actor, Vec } from '../types';

export const followRoute = (actor: Actor, route: Vec[], speed: number, dt: number) => {
  let step = speed * dt;
  while (step > 0 && route.length) {
    const p = route[0];
    const dx = p.x - actor.x, dy = p.y - actor.y, d = Math.hypot(dx, dy);
    if (d < 1e-4) { route.shift(); continue; }
    actor.targetAngle = Math.atan2(dy, dx);
    if (d <= step) {
      actor.x = p.x;
      actor.y = p.y;
      step -= d;
      route.shift();
    } else {
      actor.x += (dx / d) * step;
      actor.y += (dy / d) * step;
      step = 0;
    }
  }
  actor.angle = turnTo(actor.angle, actor.targetAngle ?? actor.angle, dt * TURN_RATE);
};
