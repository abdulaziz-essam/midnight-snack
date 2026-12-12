import { Skia } from '@shopify/react-native-skia';
import { PALETTE } from '../constants/render';
import type { Game } from '../game/Game';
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

const poseFor = ({ game, T, anim }: DrawContext): Pose => {
  const p = game.player;
  if (Math.abs(Math.cos(p.a)) > 0.3) p.fx = Math.sign(Math.cos(p.a));
  const { walkBlend: blend, walkPhase: phase } = anim;
  const idle = Math.sin(anim.clock * 2) * T * 0.014 * (1 - blend);
  return {
    x: p.x * T,
    baseY: p.y * T + T * 0.28,
    lift: Math.abs(Math.sin(phase)) * T * 0.045 * blend + idle,
    rock: Math.sin(phase) * 5 * blend,
    facing: anim.facing,
    pop: Math.max(0.001, anim.pop(0)),
    blend,
    phase,
  };
};

const hiddenSpot = (game: Game, T: number) => ({
  x: Math.floor(game.player.x) * T + T * 0.5,
  y: Math.floor(game.player.y) * T + T * 0.24,
});

const drawPeeking = ({ c, T, game, anim }: DrawContext) => {
  const { x, y } = hiddenSpot(game, T);
  const bob = Math.sin(anim.clock * 2.2) * T * 0.012;
  c.save();
  c.translate(x, y + bob);
  const s = Math.max(0.001, anim.pop(0));
  c.scale(s, s);
  c.drawPicture(
    sprite(`peek|${T.toFixed(1)}`, T, (cv) => {
      cut(cv, rrectPts(-T * 0.25, -T * 0.13, T * 0.5, T * 0.26, T * 0.1), PALETTE.robotShade, { T, seed: 71 });
      layer(cv, rrectPts(-T * 0.19, -T * 0.08, T * 0.38, T * 0.16, T * 0.06), PALETTE.screen, { T, seed: 72 });
    }),
  );
  c.restore();
};

const legPiece = (T: number) =>
  sprite(`leg|${T.toFixed(1)}`, T, (cv) => {
    layer(cv, rrectPts(-T * 0.045, -T * 0.12, T * 0.09, T * 0.12, T * 0.03), PALETTE.robotLimb, { T, seed: 81, shade: true });
    layer(cv, rrectPts(-T * 0.065, -T * 0.03, T * 0.13, T * 0.05, T * 0.02), PALETTE.robotFoot, { T, seed: 82 });
  });

const armPiece = (T: number) =>
  sprite(`arm|${T.toFixed(1)}`, T, (cv) => {
    layer(cv, rrectPts(-T * 0.03, 0, T * 0.06, T * 0.14, T * 0.03), PALETTE.robotLimb, { T, seed: 83, shade: true });
  });

const bodyPiece = (T: number) =>
  sprite(`body|${T.toFixed(1)}`, T, (cv) => {
    cut(cv, rrectPts(-T * 0.19, -T * 0.43, T * 0.38, T * 0.33, T * 0.08), PALETTE.robot, { T, seed: 84 });
    layer(cv, rrectPts(-T * 0.12, -T * 0.32, T * 0.24, T * 0.1, T * 0.03), PALETTE.robotShade, { T, seed: 85 });
  });

const headPiece = (T: number) =>
  sprite(`head|${T.toFixed(1)}`, T, (cv) => {
    const hy = T * HEAD_Y;
    cut(cv, rrectPts(-T * 0.26, hy - T * 0.21, T * 0.52, T * 0.42, T * 0.13), PALETTE.robot, { T, seed: 86 });
    layer(cv, rrectPts(-T * 0.2, hy - T * 0.15, T * 0.4, T * 0.29, T * 0.08), PALETTE.screen, { T, seed: 87 });
  });

export const drawRobot = (ctx: DrawContext) => {
  const { c, T, game, anim } = ctx;
  if (game.hidden()) {
    drawPeeking(ctx);
    return;
  }
  const pose = poseFor(ctx);
  oval(c, pose.x, pose.baseY, T * (0.24 - pose.lift / T), T * 0.07, fill('#000000', 0.28 * pose.pop));
  c.save();
  c.translate(pose.x, pose.baseY - pose.lift);
  c.scale(pose.pop, pose.pop);
  c.rotate(pose.rock, 0, 0);
  c.scale(pose.facing, 1);
  for (const side of [-1, 1]) {
    const raise = Math.max(0, Math.sin(pose.phase + (side > 0 ? 0 : Math.PI))) * T * 0.045 * pose.blend;
    c.save();
    c.translate(side * T * 0.1, -raise);
    c.drawPicture(legPiece(T));
    c.restore();
  }
  for (const side of [-1, 1]) {
    const swing = Math.sin(pose.phase + (side > 0 ? Math.PI : 0)) * 20 * pose.blend + Math.sin(anim.clock * 2) * 1.5;
    c.save();
    c.translate(side * T * 0.2, -T * 0.32);
    c.rotate(swing * side, 0, 0);
    c.drawPicture(armPiece(T));
    c.restore();
  }
  c.drawPicture(bodyPiece(T));
  c.save();
  c.translate(0, Math.sin(pose.phase * 2 + 0.6) * T * 0.012 * pose.blend);
  const sway = Math.sin(anim.clock * (1.6 + pose.blend * 2.5)) * T * 0.045;
  inkLine(c, 0, T * HEAD_Y - T * 0.21, sway, T * HEAD_Y - T * 0.36, 90, T, 0.04, PALETTE.robotLimb);
  c.drawPicture(headPiece(T));
  c.restore();
  c.restore();
};

const drawScreenEyes = ({ c, T, game, flicker, anim }: DrawContext, cx: number, cy: number, sw: number, sh: number) => {
  const lookX = Math.cos(game.player.a), lookY = Math.sin(game.player.a);
  const blink = anim.clock % 3.8 < 0.18;
  const alarmed = game.isChased;
  c.drawRect(rect(cx - sw / 2, cy - sh / 2, sw, sh), glow(PALETTE.cyan, T * 0.08, 0.15 * flicker));
  const eyePaint = glow(PALETTE.cyan, T * 0.025, flicker);
  for (const side of [-1, 1]) {
    const ex = cx + side * sw * 0.22 + lookX * sw * 0.07;
    const ey = cy - sh * 0.05 + lookY * sh * 0.08;
    if (game.isHappy) {
      const pb = Skia.PathBuilder.Make();
      pb.addArc(rect(ex - sw * 0.08, ey - sw * 0.02, sw * 0.16, sw * 0.16), 200, 140);
      c.drawPath(pb.build(), stroke(PALETTE.cyan, sw * 0.06, flicker));
      continue;
    }
    const ew = sw * (alarmed ? 0.17 : 0.13);
    const eh = sh * (alarmed ? 0.5 : 0.38) * (blink ? 0.15 : 1);
    rrect(c, ex - ew / 2, ey - eh / 2, ew, eh, ew * 0.4, eyePaint);
  }
};

export const drawRobotGlow = (ctx: DrawContext) => {
  const { c, T, game, flicker, anim } = ctx;
  if (game.hidden()) {
    const { x, y } = hiddenSpot(game, T);
    drawScreenEyes(ctx, x, y + Math.sin(anim.clock * 2.2) * T * 0.012, T * 0.38, T * 0.16);
    return;
  }
  const pose = poseFor(ctx);
  if (pose.pop < 0.5) return;
  const top = pose.baseY - pose.lift;
  const s = pose.pop;
  const head = top + T * HEAD_Y * s + Math.sin(pose.phase * 2 + 0.6) * T * 0.012 * pose.blend;
  c.drawCircle(pose.x, top - T * 0.29 * s, T * 0.06, glow(PALETTE.cyan, T * 0.06, 0.7 + Math.sin(anim.clock * 3) * 0.3));
  c.drawCircle(
    pose.x + Math.sin(anim.clock * (1.6 + pose.blend * 2.5)) * T * 0.045 * pose.facing,
    top - T * 1.04 * s,
    T * 0.05,
    glow(PALETTE.cyan, T * 0.05, flicker),
  );
  drawScreenEyes(ctx, pose.x, head, T * 0.4 * s, T * 0.29 * s);
};
