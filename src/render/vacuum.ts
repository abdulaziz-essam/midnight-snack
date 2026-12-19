import { Skia, type SkPath } from '@shopify/react-native-skia';
import { VIEW_HALF_ANGLE, VIEW_RANGE } from '../constants/game';
import { LIGHTING, PALETTE } from '../constants/render';
import type { Game } from '../game/engine/Game';
import { rayLength } from '../game/world/grid';
import { TAU, toDegrees } from '../game/world/math';
import type { Guard } from '../game/types';
import { fill, glow, oval } from './paint';
import { circlePts, cut, domeShade, ellipsePts, inkLine, layer, roundEdge, sprite } from './pencil';
import type { DrawContext } from './types';

export const buildVisionCone = (game: Game, guard: Guard, tileSize: number): SkPath => {
  const pb = Skia.PathBuilder.Make();
  pb.moveTo(guard.x * tileSize, guard.y * tileSize);
  for (let i = 0; i <= LIGHTING.coneSteps; i++) {
    const a = guard.angle - VIEW_HALF_ANGLE + (2 * VIEW_HALF_ANGLE * i) / LIGHTING.coneSteps;
    const d = rayLength(game.grid, guard, a, VIEW_RANGE, LIGHTING.coneMarch);
    pb.lineTo((guard.x + Math.cos(a) * d) * tileSize, (guard.y + Math.sin(a) * d) * tileSize);
  }
  pb.close();
  return pb.build();
};

const eyeColor = (guard: Guard) => {
  if (guard.state === 'chase') return PALETTE.eyeChase;
  if (guard.state === 'search') return PALETTE.eyeSearch;
  return PALETTE.eyePatrol;
};

const bodyPiece = (tileSize: number) =>
  sprite(`vac|${tileSize.toFixed(1)}`, tileSize, (cv) => {
    cut(cv, circlePts(0, 0, tileSize * 0.36, 18), PALETTE.vacuumRing, { T: tileSize, seed: 41, lw: Math.max(1, tileSize * 0.04), depth: 0, lit: false });
    layer(cv, circlePts(0, 0, tileSize * 0.28, 16), PALETTE.vacuumBody, { T: tileSize, seed: 42, shade: true, hatchAngle: -0.6 });
    layer(cv, ellipsePts(-tileSize * 0.1, -tileSize * 0.09, tileSize * 0.1, tileSize * 0.045, 8), '#f4ead3', { T: tileSize, seed: 43 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      cv.drawCircle(Math.cos(a) * tileSize * 0.18, Math.sin(a) * tileSize * 0.18, tileSize * 0.018, fill(PALETTE.vacuumVent));
    }
  });

const domePiece = (tileSize: number) => sprite(`vacdome|${tileSize.toFixed(1)}`, tileSize, (cv) => domeShade(cv, tileSize * 0.36));

export const drawVacuum = ({ canvas, tileSize, game, anim }: DrawContext, guard: Guard, index: number) => {
  const s = Math.max(0.001, anim.pop(2 + index));
  // Soft rumble while chasing instead of random jitter.
  const rumble = guard.state === 'chase' ? Math.sin(anim.clock * 40) * tileSize * 0.012 : 0;
  const bob = Math.sin(anim.clock * 1.6 + index * 1.7) * tileSize * 0.008;
  const x = guard.x * tileSize + rumble, y = guard.y * tileSize + bob;
  oval(canvas, x + tileSize * 0.05, y + tileSize * 0.08, tileSize * 0.38 * s, tileSize * 0.34 * s, fill('#000000', 0.3));
  roundEdge(canvas, x, y, tileSize * 0.36 * s, Math.max(3, tileSize * 0.095) * s);
  canvas.save();
  canvas.translate(x, y);
  canvas.scale(s, s);
  canvas.rotate(toDegrees(guard.angle), 0, 0);
  const phase = anim.brush[index] ?? 0;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const a = phase * side + (i * TAU) / 3;
      inkLine(canvas, tileSize * 0.26, side * tileSize * 0.24, tileSize * 0.26 + Math.cos(a) * tileSize * 0.13, side * tileSize * 0.24 + Math.sin(a) * tileSize * 0.13, 60 + i, tileSize, 0.02, PALETTE.vacuumBrush);
    }
  }
  canvas.drawPicture(bodyPiece(tileSize));
  canvas.restore();
  canvas.save();
  canvas.translate(x, y);
  canvas.scale(s, s);
  canvas.drawPicture(domePiece(tileSize));
  canvas.restore();
};

export const drawVacuumEye = ({ canvas, tileSize, anim }: DrawContext, guard: Guard, index: number) => {
  const s = anim.pop(2 + index);
  if (s < 0.4) return;
  const color = eyeColor(guard);
  const t = anim.clock;
  const pulse = guard.state === 'chase'
    ? 0.75 + Math.sin(t * 9) * 0.25
    : 0.75 + Math.sin(t * 1.6 + guard.waypoints[0].x) * 0.2;
  const ex = guard.x * tileSize + Math.cos(guard.angle) * tileSize * 0.24;
  const ey = guard.y * tileSize + Math.sin(guard.angle) * tileSize * 0.24;
  canvas.drawCircle(ex, ey, tileSize * 0.2, glow(color, tileSize * 0.12, 0.6 * pulse));
  canvas.save();
  canvas.translate(ex, ey);
  canvas.rotate(toDegrees(guard.angle), 0, 0);
  oval(canvas, 0, 0, tileSize * 0.045, tileSize * 0.11, fill(color, pulse));
  oval(canvas, 0, 0, tileSize * 0.02, tileSize * 0.07, fill(PALETTE.eyeCore, pulse));
  canvas.restore();
};
