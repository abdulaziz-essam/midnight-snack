import { Skia } from '@shopify/react-native-skia';
import { PALETTE } from '../constants/render';
import type { Game } from '../game/engine/Game';
import { fill, glow, oval, rect, rrect, stroke } from './paint';
import { cut, inkLine, layer, rrectPts, sprite } from './pencil';
import type { DrawContext } from './types';

const HEAD_Y = -0.67;

interface Pose {
  x: number;
  baseY: number;
  lift: number;
  rock: number;
  facing: number;
  pop: number;
  blend: number;
  phase: number;
}

const poseFor = ({ game, tileSize, anim }: DrawContext): Pose => {
  const p = game.player;
  if (Math.abs(Math.cos(p.angle)) > 0.3) p.facingX = Math.sign(Math.cos(p.angle));
  const { walkBlend: blend, walkPhase: phase } = anim;
  const idle = Math.sin(anim.clock * 2) * tileSize * 0.014 * (1 - blend);
  return {
    x: p.x * tileSize,
    baseY: p.y * tileSize + tileSize * 0.28,
    lift: Math.abs(Math.sin(phase)) * tileSize * 0.045 * blend + idle,
    rock: Math.sin(phase) * 5 * blend,
    facing: anim.facing,
    pop: Math.max(0.001, anim.pop(0)),
    blend,
    phase,
  };
};

const hiddenSpot = (game: Game, tileSize: number) => ({
  x: Math.floor(game.player.x) * tileSize + tileSize * 0.5,
  y: Math.floor(game.player.y) * tileSize + tileSize * 0.24,
});

const drawPeeking = ({ canvas, tileSize, game, anim }: DrawContext) => {
  const { x, y } = hiddenSpot(game, tileSize);
  const bob = Math.sin(anim.clock * 2.2) * tileSize * 0.012;
  canvas.save();
  canvas.translate(x, y + bob);
  const s = Math.max(0.001, anim.pop(0));
  canvas.scale(s, s);
  canvas.drawPicture(
    sprite(`peek|${tileSize.toFixed(1)}`, tileSize, (cv) => {
      cut(cv, rrectPts(-tileSize * 0.25, -tileSize * 0.13, tileSize * 0.5, tileSize * 0.26, tileSize * 0.1), PALETTE.robotShade, { T: tileSize, seed: 71 });
      layer(cv, rrectPts(-tileSize * 0.19, -tileSize * 0.08, tileSize * 0.38, tileSize * 0.16, tileSize * 0.06), PALETTE.screen, { T: tileSize, seed: 72 });
    }),
  );
  canvas.restore();
};

const legPiece = (tileSize: number) =>
  sprite(`leg|${tileSize.toFixed(1)}`, tileSize, (cv) => {
    layer(cv, rrectPts(-tileSize * 0.045, -tileSize * 0.12, tileSize * 0.09, tileSize * 0.12, tileSize * 0.03), PALETTE.robotLimb, { T: tileSize, seed: 81, shade: true });
    layer(cv, rrectPts(-tileSize * 0.065, -tileSize * 0.03, tileSize * 0.13, tileSize * 0.05, tileSize * 0.02), PALETTE.robotFoot, { T: tileSize, seed: 82 });
  });

const armPiece = (tileSize: number) =>
  sprite(`arm|${tileSize.toFixed(1)}`, tileSize, (cv) => {
    layer(cv, rrectPts(-tileSize * 0.03, 0, tileSize * 0.06, tileSize * 0.14, tileSize * 0.03), PALETTE.robotLimb, { T: tileSize, seed: 83, shade: true });
  });

const bodyPiece = (tileSize: number) =>
  sprite(`body|${tileSize.toFixed(1)}`, tileSize, (cv) => {
    cut(cv, rrectPts(-tileSize * 0.19, -tileSize * 0.43, tileSize * 0.38, tileSize * 0.33, tileSize * 0.08), PALETTE.robot, { T: tileSize, seed: 84 });
    layer(cv, rrectPts(-tileSize * 0.12, -tileSize * 0.32, tileSize * 0.24, tileSize * 0.1, tileSize * 0.03), PALETTE.robotShade, { T: tileSize, seed: 85 });
  });

const headPiece = (tileSize: number) =>
  sprite(`head|${tileSize.toFixed(1)}`, tileSize, (cv) => {
    const hy = tileSize * HEAD_Y;
    cut(cv, rrectPts(-tileSize * 0.26, hy - tileSize * 0.21, tileSize * 0.52, tileSize * 0.42, tileSize * 0.13), PALETTE.robot, { T: tileSize, seed: 86 });
    layer(cv, rrectPts(-tileSize * 0.2, hy - tileSize * 0.15, tileSize * 0.4, tileSize * 0.29, tileSize * 0.08), PALETTE.screen, { T: tileSize, seed: 87 });
  });

export const drawRobot = (ctx: DrawContext) => {
  const { canvas, tileSize, game, anim } = ctx;
  if (game.hidden()) {
    drawPeeking(ctx);
    return;
  }
  const pose = poseFor(ctx);
  oval(canvas, pose.x, pose.baseY, tileSize * (0.24 - pose.lift / tileSize), tileSize * 0.07, fill('#000000', 0.28 * pose.pop));
  canvas.save();
  canvas.translate(pose.x, pose.baseY - pose.lift);
  canvas.scale(pose.pop, pose.pop);
  canvas.rotate(pose.rock, 0, 0);
  canvas.scale(pose.facing, 1);
  for (const side of [-1, 1]) {
    const raise = Math.max(0, Math.sin(pose.phase + (side > 0 ? 0 : Math.PI))) * tileSize * 0.045 * pose.blend;
    canvas.save();
    canvas.translate(side * tileSize * 0.1, -raise);
    canvas.drawPicture(legPiece(tileSize));
    canvas.restore();
  }
  for (const side of [-1, 1]) {
    const swing = Math.sin(pose.phase + (side > 0 ? Math.PI : 0)) * 20 * pose.blend + Math.sin(anim.clock * 2) * 1.5;
    canvas.save();
    canvas.translate(side * tileSize * 0.2, -tileSize * 0.32);
    canvas.rotate(swing * side, 0, 0);
    canvas.drawPicture(armPiece(tileSize));
    canvas.restore();
  }
  canvas.drawPicture(bodyPiece(tileSize));
  canvas.save();
  canvas.translate(0, Math.sin(pose.phase * 2 + 0.6) * tileSize * 0.012 * pose.blend);
  const sway = Math.sin(anim.clock * (1.6 + pose.blend * 2.5)) * tileSize * 0.045;
  inkLine(canvas, 0, tileSize * HEAD_Y - tileSize * 0.21, sway, tileSize * HEAD_Y - tileSize * 0.36, 90, tileSize, 0.04, PALETTE.robotLimb);
  canvas.drawPicture(headPiece(tileSize));
  canvas.restore();
  canvas.restore();
};

const drawScreenEyes = ({ canvas, tileSize, game, flicker, anim }: DrawContext, cx: number, cy: number, sw: number, sh: number) => {
  const lookX = Math.cos(game.player.angle), lookY = Math.sin(game.player.angle);
  const blink = anim.clock % 3.8 < 0.18;
  const alarmed = game.isChased;
  canvas.drawRect(rect(cx - sw / 2, cy - sh / 2, sw, sh), glow(PALETTE.cyan, tileSize * 0.08, 0.15 * flicker));
  const eyePaint = glow(PALETTE.cyan, tileSize * 0.025, flicker);
  for (const side of [-1, 1]) {
    const ex = cx + side * sw * 0.22 + lookX * sw * 0.07;
    const ey = cy - sh * 0.05 + lookY * sh * 0.08;
    if (game.isHappy) {
      const pb = Skia.PathBuilder.Make();
      pb.addArc(rect(ex - sw * 0.08, ey - sw * 0.02, sw * 0.16, sw * 0.16), 200, 140);
      canvas.drawPath(pb.build(), stroke(PALETTE.cyan, sw * 0.06, flicker));
      continue;
    }
    const ew = sw * (alarmed ? 0.17 : 0.13);
    const eh = sh * (alarmed ? 0.5 : 0.38) * (blink ? 0.15 : 1);
    rrect(canvas, ex - ew / 2, ey - eh / 2, ew, eh, ew * 0.4, eyePaint);
  }
};

export const drawRobotGlow = (ctx: DrawContext) => {
  const { canvas, tileSize, game, flicker, anim } = ctx;
  if (game.hidden()) {
    const { x, y } = hiddenSpot(game, tileSize);
    drawScreenEyes(ctx, x, y + Math.sin(anim.clock * 2.2) * tileSize * 0.012, tileSize * 0.38, tileSize * 0.16);
    return;
  }
  const pose = poseFor(ctx);
  if (pose.pop < 0.5) return;
  const top = pose.baseY - pose.lift;
  const s = pose.pop;
  const head = top + tileSize * HEAD_Y * s + Math.sin(pose.phase * 2 + 0.6) * tileSize * 0.012 * pose.blend;
  canvas.drawCircle(pose.x, top - tileSize * 0.29 * s, tileSize * 0.06, glow(PALETTE.cyan, tileSize * 0.06, 0.7 + Math.sin(anim.clock * 3) * 0.3));
  canvas.drawCircle(
    pose.x + Math.sin(anim.clock * (1.6 + pose.blend * 2.5)) * tileSize * 0.045 * pose.facing,
    top - tileSize * 1.04 * s,
    tileSize * 0.05,
    glow(PALETTE.cyan, tileSize * 0.05, flicker),
  );
  drawScreenEyes(ctx, pose.x, head, tileSize * 0.4 * s, tileSize * 0.29 * s);
};
