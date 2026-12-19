import { Skia, type SkPath } from '@shopify/react-native-skia';
import { BOSS } from '../constants/game';
import { LIGHTING, PALETTE } from '../constants/render';
import { bossBeamOn } from '../game/entities/boss';
import type { Game } from '../game/engine/Game';
import { rayLength } from '../game/world/grid';
import { TAU, toDegrees } from '../game/world/math';
import { fill, glow, oval, rect } from './paint';
import { circlePts, cut, domeShade, ellipsePts, INK, inkLine, layer, roundEdge, rrectPts, sprite } from './pencil';
import type { DrawContext } from './types';

export const buildBossCone = (game: Game, tileSize: number): SkPath | null => {
  const boss = game.boss;
  if (!boss || !bossBeamOn(boss)) return null;
  const pb = Skia.PathBuilder.Make();
  pb.moveTo(boss.x * tileSize, boss.y * tileSize);
  const steps = 40;
  for (let i = 0; i <= steps; i++) {
    const a = boss.angle - BOSS.halfAngle + (2 * BOSS.halfAngle * i) / steps;
    const d = rayLength(game.grid, boss, a, BOSS.range, LIGHTING.coneMarch);
    pb.lineTo((boss.x + Math.cos(a) * d) * tileSize, (boss.y + Math.sin(a) * d) * tileSize);
  }
  pb.close();
  return pb.build();
};

const bodyPiece = (tileSize: number) =>
  sprite(`boss|${tileSize.toFixed(1)}`, tileSize, (cv) => {
    const r = tileSize * BOSS.radius;
    cut(cv, circlePts(0, 0, r, 22), '#9b95a3', { T: tileSize, seed: 91, lw: Math.max(1.5, tileSize * 0.05), depth: 0, lit: false });
    layer(cv, circlePts(0, 0, r * 0.78, 20), '#6d6875', { T: tileSize, seed: 92, shade: true, hatchAngle: -0.6, lw: Math.max(1.4, tileSize * 0.04) });
    layer(cv, ellipsePts(-r * 0.3, -r * 0.35, r * 0.28, r * 0.1, 10), '#f4ead3', { T: tileSize, seed: 93 });
    layer(cv, rrectPts(-r * 0.2, -r * 0.1, r * 0.55, r * 0.2, r * 0.06), '#4a4652', { T: tileSize, seed: 94 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      cv.drawCircle(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, tileSize * 0.025, fill(PALETTE.vacuumVent));
    }
  });

const domePiece = (tileSize: number) => sprite(`bossdome|${tileSize.toFixed(1)}`, tileSize, (cv) => domeShade(cv, tileSize * BOSS.radius));

/** The socket on the wall, and the cord that runs to the Big Upright. */
export const drawBossCord = ({ canvas, tileSize, game, anim }: DrawContext) => {
  const boss = game.boss, socket = game.socketPos;
  if (!boss || !socket) return;
  const sx = socket.x * tileSize, sy = socket.y * tileSize;
  const plate = sprite(`socket|${tileSize.toFixed(1)}`, tileSize, (cv) => {
    cut(cv, rrectPts(-tileSize * 0.22, -tileSize * 0.32, tileSize * 0.44, tileSize * 0.64, tileSize * 0.06), '#f4ead3', { T: tileSize, seed: 95, shade: false, lw: Math.max(1.4, tileSize * 0.04) });
    cv.drawCircle(0, -tileSize * 0.1, tileSize * 0.04, fill(INK));
    cv.drawCircle(0, tileSize * 0.1, tileSize * 0.04, fill(INK));
  });
  canvas.save();
  canvas.translate(sx, sy);
  canvas.drawPicture(plate);
  canvas.restore();
  if (boss.phase === 'dead') {
    // Unplugged cord lies slack on the floor.
    const slackX = sx - tileSize * 0.6, slackY = sy + tileSize * 0.5;
    inkLine(canvas, sx - tileSize * 0.2, sy, slackX, slackY, 96, tileSize, 0.07);
    return;
  }
  const n = 14;
  let px = boss.x * tileSize, py = boss.y * tileSize;
  for (let i = 1; i <= n; i++) {
    const k = i / n;
    const x = boss.x * tileSize + (sx - boss.x * tileSize) * k;
    const y = boss.y * tileSize + (sy - boss.y * tileSize) * k + Math.sin(k * Math.PI * 3 + anim.clock * 1.2) * tileSize * 0.08;
    inkLine(canvas, px, py, x, y, 100 + i, tileSize, 0.07);
    px = x; py = y;
  }
};

export const drawBoss = ({ canvas, tileSize, game, anim }: DrawContext) => {
  const boss = game.boss;
  if (!boss) return;
  const pop = Math.max(0.001, anim.pop(2));
  const shake = boss.phase === 'windup' ? Math.sin(anim.clock * 50) * tileSize * 0.025 : 0;
  const sag = boss.phase === 'dead' ? 0.94 : 1;
  oval(canvas, boss.x * tileSize + tileSize * 0.08, boss.y * tileSize + tileSize * 0.14, tileSize * BOSS.radius * pop, tileSize * BOSS.radius * 0.9 * pop, fill('#000000', 0.3));
  roundEdge(canvas, boss.x * tileSize + shake, boss.y * tileSize, tileSize * BOSS.radius * pop * sag, Math.max(4, tileSize * 0.13) * pop);
  canvas.save();
  canvas.translate(boss.x * tileSize + shake, boss.y * tileSize);
  canvas.scale(pop * sag, pop * sag);
  canvas.rotate(toDegrees(boss.angle), 0, 0);
  const spin = boss.phase === 'dead' ? 0 : anim.clock * (boss.phase === 'charge' ? 12 : 5);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const a = spin * side + (i * TAU) / 4;
      const bx = tileSize * BOSS.radius * 0.95, by = side * tileSize * 0.45;
      inkLine(canvas, bx, by, bx + Math.cos(a) * tileSize * 0.22, by + Math.sin(a) * tileSize * 0.22, 80 + i, tileSize, 0.03, PALETTE.vacuumBrush);
    }
  }
  canvas.drawPicture(bodyPiece(tileSize));
  canvas.restore();
  canvas.save();
  canvas.translate(boss.x * tileSize + shake, boss.y * tileSize);
  canvas.scale(pop * sag, pop * sag);
  canvas.drawPicture(domePiece(tileSize));
  canvas.restore();
};

export const drawBossEye = ({ canvas, tileSize, game, anim }: DrawContext) => {
  const boss = game.boss;
  if (!boss || anim.pop(2) < 0.4) return;
  const t = anim.clock;
  const ex = boss.x * tileSize + Math.cos(boss.angle) * tileSize * 0.52;
  const ey = boss.y * tileSize + Math.sin(boss.angle) * tileSize * 0.52;
  if (boss.phase === 'dead') {
    canvas.drawCircle(ex, ey, tileSize * 0.07, fill('#55515c'));
    return;
  }
  const color = boss.phase === 'windup' || boss.phase === 'charge' ? PALETTE.eyeChase : boss.phase === 'stunned' ? PALETTE.eyeSearch : PALETTE.eyePatrol;
  const pulse = boss.phase === 'windup' ? 0.6 + Math.sin(t * 28) * 0.4 : 0.75 + Math.sin(t * 2) * 0.2;
  canvas.drawCircle(ex, ey, tileSize * 0.34, glow(color, tileSize * 0.2, 0.6 * pulse));
  canvas.save();
  canvas.translate(ex, ey);
  canvas.rotate(toDegrees(boss.angle), 0, 0);
  oval(canvas, 0, 0, tileSize * 0.09, tileSize * 0.2, fill(color, pulse));
  oval(canvas, 0, 0, tileSize * 0.04, tileSize * 0.12, fill(PALETTE.eyeCore, pulse));
  canvas.restore();
  if (boss.phase === 'stunned') {
    for (let i = 0; i < 3; i++) {
      const a = t * 3 + (i * TAU) / 3;
      const sx = boss.x * tileSize + Math.cos(a) * tileSize * 0.6, sy = boss.y * tileSize - tileSize * 0.95 + Math.sin(a) * tileSize * 0.18;
      canvas.drawRect(rect(sx - 3, sy - 1, 6, 2), fill(INK));
      canvas.drawRect(rect(sx - 1, sy - 3, 2, 6), fill(INK));
    }
  }
};
