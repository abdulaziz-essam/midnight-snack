import { Skia, type SkPath } from '@shopify/react-native-skia';
import { VIEW_HALF_ANGLE, VIEW_RANGE } from '../constants/game';
import { LIGHTING, PALETTE } from '../constants/render';
import type { Game } from '../game/Game';
import { rayLength } from '../game/grid';
import { TAU, toDegrees } from '../game/math';
import type { Guard } from '../game/types';
import { fill, glow, oval } from './paint';
import { circlePts, cut, ellipsePts, inkLine, layer, sprite } from './pencil';
import type { DrawContext } from './types';

export const buildVisionCone = (game: Game, guard: Guard, T: number): SkPath => {
  const pb = Skia.PathBuilder.Make();
  pb.moveTo(guard.x * T, guard.y * T);
  for (let i = 0; i <= LIGHTING.coneSteps; i++) {
    const a = guard.a - VIEW_HALF_ANGLE + (2 * VIEW_HALF_ANGLE * i) / LIGHTING.coneSteps;
    const d = rayLength(game.grid, guard, a, VIEW_RANGE, LIGHTING.coneMarch);
    pb.lineTo((guard.x + Math.cos(a) * d) * T, (guard.y + Math.sin(a) * d) * T);
  }
  pb.close();
  return pb.build();
};

const eyeColor = (guard: Guard) => {
  if (guard.state === 'chase') return PALETTE.eyeChase;
  if (guard.state === 'search') return PALETTE.eyeSearch;
  return PALETTE.eyePatrol;
};

const bodyPiece = (T: number) =>
  sprite(`vac|${T.toFixed(1)}`, T, (cv) => {
    cut(cv, circlePts(0, 0, T * 0.36, 18), PALETTE.vacuumRing, { T, seed: 41, lw: Math.max(1, T * 0.04) });
    layer(cv, circlePts(0, 0, T * 0.28, 16), PALETTE.vacuumBody, { T, seed: 42, shade: true, hatchAngle: -0.6 });
    layer(cv, ellipsePts(-T * 0.1, -T * 0.09, T * 0.1, T * 0.045, 8), '#f4ead3', { T, seed: 43 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      cv.drawCircle(Math.cos(a) * T * 0.18, Math.sin(a) * T * 0.18, T * 0.018, fill(PALETTE.vacuumVent));
    }
  });

export const drawVacuum = ({ c, T, game, anim }: DrawContext, guard: Guard, index: number) => {
  const s = Math.max(0.001, anim.pop(2 + index));
  // Soft rumble while chasing instead of random jitter.
  const rumble = guard.state === 'chase' ? Math.sin(anim.clock * 40) * T * 0.012 : 0;
  const bob = Math.sin(anim.clock * 1.6 + index * 1.7) * T * 0.008;
  const x = guard.x * T + rumble, y = guard.y * T + bob;
  oval(c, x + T * 0.05, y + T * 0.08, T * 0.38 * s, T * 0.34 * s, fill('#000000', 0.3));
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.rotate(toDegrees(guard.a), 0, 0);
  const phase = anim.brush[index] ?? 0;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const a = phase * side + (i * TAU) / 3;
      inkLine(c, T * 0.26, side * T * 0.24, T * 0.26 + Math.cos(a) * T * 0.13, side * T * 0.24 + Math.sin(a) * T * 0.13, 60 + i, T, 0.02, PALETTE.vacuumBrush);
    }
  }
  c.drawPicture(bodyPiece(T));
  c.restore();
};

export const drawVacuumEye = ({ c, T, anim }: DrawContext, guard: Guard, index: number) => {
  const s = anim.pop(2 + index);
  if (s < 0.4) return;
  const color = eyeColor(guard);
  const t = anim.clock;
  const pulse = guard.state === 'chase'
    ? 0.75 + Math.sin(t * 9) * 0.25
    : 0.75 + Math.sin(t * 1.6 + guard.wps[0].x) * 0.2;
  const ex = guard.x * T + Math.cos(guard.a) * T * 0.24;
  const ey = guard.y * T + Math.sin(guard.a) * T * 0.24;
  c.drawCircle(ex, ey, T * 0.2, glow(color, T * 0.12, 0.6 * pulse));
  c.save();
  c.translate(ex, ey);
  c.rotate(toDegrees(guard.a), 0, 0);
  oval(c, 0, 0, T * 0.045, T * 0.11, fill(color, pulse));
  oval(c, 0, 0, T * 0.02, T * 0.07, fill(PALETTE.eyeCore, pulse));
  c.restore();
};
