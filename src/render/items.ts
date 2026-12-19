import { Skia } from '@shopify/react-native-skia';
import { PALETTE } from '../constants/render';
import { hash, TAU } from '../game/world/math';
import { fill, glow, oval, rect, stroke, thin } from './paint';
import { circlePts, cut, ellipsePts, INK, inkLine, layer, rrectPts, sprite } from './pencil';
import type { DrawContext } from './types';

const doorFrame = (tileSize: number) =>
  sprite(`doorframe|${tileSize.toFixed(1)}`, tileSize, (cv) => {
    cut(cv, rrectPts(-tileSize * 0.38, -tileSize * 0.42, tileSize * 0.76, tileSize * 0.84, tileSize * 0.08), PALETTE.doorFrame, { T: tileSize, seed: 11, lw: thin(tileSize, 0.04) });
    layer(cv, rrectPts(-tileSize * 0.3, -tileSize * 0.34, tileSize * 0.6, tileSize * 0.68, tileSize * 0.05), PALETTE.doorPanel, { T: tileSize, seed: 12, shade: true });
  });

const doorFlap = (tileSize: number, open: boolean) =>
  sprite(`doorflap|${tileSize.toFixed(1)}|${open}`, tileSize, (cv) => {
    layer(cv, rrectPts(0, -tileSize * 0.3, tileSize * 0.6, tileSize * 0.6, tileSize * 0.04), open ? PALETTE.doorOpen : PALETTE.doorLocked, { T: tileSize, seed: 13, shade: true });
    cv.drawCircle(tileSize * 0.5, 0, tileSize * 0.03, fill(INK));
    inkLine(cv, tileSize * 0.1, -tileSize * 0.05, tileSize * 0.46, -tileSize * 0.05, 14, tileSize, 0.02);
    inkLine(cv, tileSize * 0.1, tileSize * 0.1, tileSize * 0.46, tileSize * 0.1, 15, tileSize, 0.02);
  });

export const drawExit = ({ canvas, tileSize, game, anim }: DrawContext) => {
  const x = game.exitPos.x * tileSize, y = game.exitPos.y * tileSize;
  const pop = Math.max(0.001, anim.pop(1));
  canvas.save();
  canvas.translate(x, y);
  canvas.scale(pop, pop);
  canvas.drawPicture(doorFrame(tileSize));
  // The flap hinges on the left edge and swings open on a soft spring.
  const open = Math.min(1.15, Math.max(-0.1, anim.doorOpen));
  const sway = game.exitOpen ? Math.sin(anim.clock * 1.7) * 0.035 : 0;
  const angle = Math.min(1.2, Math.max(0, open * 1.15 + sway));
  if (open > 0.02) {
    canvas.drawRect(rect(-tileSize * 0.3, -tileSize * 0.34, tileSize * 0.6, tileSize * 0.68), fill(PALETTE.doorLight, 0.85 * Math.min(1, open)));
  }
  canvas.save();
  canvas.translate(-tileSize * 0.3, 0);
  canvas.scale(Math.max(0.08, Math.cos(angle)), 1 - angle * 0.06);
  canvas.drawPicture(doorFlap(tileSize, game.exitOpen));
  canvas.restore();
  canvas.restore();
};

const cookieSprite = (tileSize: number, kx: number, ky: number) =>
  sprite(`cookie|${tileSize.toFixed(1)}|${kx}|${ky}`, tileSize, (cv) => {
    cut(cv, circlePts(0, 0, tileSize * 0.23, 14), PALETTE.cookie, { T: tileSize, seed: Math.floor(kx * 7 + ky * 13), lw: thin(tileSize, 0.04) });
    for (let i = 0; i < 4; i++) {
      const a = hash(kx, ky, i + 20) * TAU, d = tileSize * (0.05 + hash(kx, ky, i + 30) * 0.11);
      layer(cv, ellipsePts(Math.cos(a) * d, Math.sin(a) * d, tileSize * 0.04, tileSize * 0.033, 7), PALETTE.chip, { T: tileSize, seed: i + 3, lw: 1 });
    }
  });

export const drawCookies = ({ canvas, tileSize, game, anim }: DrawContext) => {
  game.cookies.forEach((k, i) => {
    const collect = anim.cookieCollect(i);
    if (k.collected && collect >= 1) return;
    let scale = Math.max(0.001, anim.pop(3 + i));
    let lift = 0, alpha = 1;
    if (k.collected) {
      scale = collect < 0.3 ? 1 + (collect / 0.3) * 0.35 : 1.35 * Math.pow(1 - (collect - 0.3) / 0.7, 2);
      lift = -collect * tileSize * 0.45;
      alpha = 1 - collect * 0.6;
    }
    const bob = Math.sin(anim.clock * 1.8 + i * 1.3) * tileSize * 0.022;
    const x = k.x * tileSize, y = k.y * tileSize + bob + lift;
    oval(canvas, x + tileSize * 0.03, k.y * tileSize + tileSize * 0.2, tileSize * 0.18 * scale, tileSize * 0.05 * scale, fill('#000000', 0.25 * alpha));
    canvas.save();
    canvas.translate(x, y);
    canvas.rotate(Math.sin(anim.clock * 1.2 + i) * 4, 0, 0);
    canvas.scale(scale, scale);
    if (alpha < 1) canvas.saveLayer(Skia.Paint().copy());
    canvas.drawPicture(cookieSprite(tileSize, k.x, k.y));
    if (alpha < 1) canvas.restore();
    canvas.restore();
  });
};

export const drawCookieGlints = ({ canvas, tileSize, game, anim }: DrawContext) => {
  game.cookies.forEach((k, i) => {
    if (k.collected) return;
    const x = k.x * tileSize, y = k.y * tileSize + Math.sin(anim.clock * 1.8 + i * 1.3) * tileSize * 0.022;
    const phase = (anim.clock * 0.45 + k.x * 0.37) % 2.6;
    const a = phase < 0.8 ? Math.sin((phase / 0.8) * Math.PI) : 0;
    canvas.drawCircle(x, y, tileSize * 0.28, glow(PALETTE.cookieGlow, tileSize * 0.15, 0.1 + a * 0.28));
    if (a <= 0.05) return;
    const s = tileSize * 0.16 * a;
    const sparkle = stroke(PALETTE.glint, thin(tileSize, 0.025), a);
    canvas.drawLine(x + tileSize * 0.1 - s, y - tileSize * 0.1, x + tileSize * 0.1 + s, y - tileSize * 0.1, sparkle);
    canvas.drawLine(x + tileSize * 0.1, y - tileSize * 0.1 - s, x + tileSize * 0.1, y - tileSize * 0.1 + s, sparkle);
  });
};

export const drawPlayerPath = ({ canvas, tileSize, game, anim }: DrawContext) => {
  const { path } = game.player;
  if (!path.length) return;
  const pb = Skia.PathBuilder.Make();
  pb.moveTo(game.player.x * tileSize, game.player.y * tileSize);
  for (const p of path) pb.lineTo(p.x * tileSize, p.y * tileSize);
  const dash = stroke(INK, Math.max(1.5, tileSize * 0.045), 0.6).copy();
  dash.setPathEffect(Skia.PathEffect.MakeDash([tileSize * 0.1, tileSize * 0.16], -anim.clock * tileSize * 0.35));
  canvas.drawPath(pb.build(), dash);
  const end = path[path.length - 1];
  const ex = end.x * tileSize, ey = end.y * tileSize, r = tileSize * (0.11 + Math.sin(anim.clock * 3) * 0.015);
  const mark = stroke(PALETTE.ring, thin(tileSize, 0.05), 0.85);
  canvas.drawLine(ex - r, ey - r, ex + r, ey + r, mark);
  canvas.drawLine(ex - r, ey + r, ex + r, ey - r, mark);
};

export const drawParticles = ({ canvas, tileSize, game }: DrawContext) => {
  for (const p of game.particles) {
    const a = Math.min(1, (p.life / p.max) * 1.5);
    const x = p.x * tileSize, y = p.y * tileSize;
    if (p.kind === 'text') {
      const r = tileSize * 0.3 * (1.6 - a);
      canvas.drawPath(circlePath(x, y, r, p.rotation), stroke(PALETTE.ring, thin(tileSize, 0.05), a * 0.8));
    } else if (p.kind === 'star') {
      const s = tileSize * 0.09 * a;
      const ink = stroke(INK, thin(tileSize, 0.03), a);
      canvas.save();
      canvas.translate(x, y);
      canvas.rotate((1 - a) * 160 + p.rotation * 20, 0, 0);
      canvas.drawLine(-s, 0, s, 0, ink);
      canvas.drawLine(0, -s, 0, s, ink);
      canvas.restore();
    } else {
      canvas.save();
      canvas.translate(x, y);
      canvas.rotate((1 - a) * 220 + p.rotation * 30, 0, 0);
      canvas.drawRect(rect(-tileSize * 0.03, -tileSize * 0.03, tileSize * 0.06 * a + 1, tileSize * 0.05 * a + 1), fill(PALETTE.cookie, a));
      canvas.restore();
    }
  }
};

const circlePath = (x: number, y: number, r: number, wob: number) => {
  const pb = Skia.PathBuilder.Make();
  const n = 16;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * TAU * 1.06;
    const rr = r * (1 + Math.sin(a * 2 + wob) * 0.05);
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
    if (i) pb.lineTo(px, py);
    else pb.moveTo(px, py);
  }
  return pb.build();
};

/** Dust and paper scraps drifting slowly through the air. */
export const drawDust = ({ canvas, tileSize, game, anim }: DrawContext) => {
  const W = game.cols * tileSize, H = game.rows * tileSize;
  const mote = fill('#fff2c0', 0.5);
  for (let i = 0; i < 18; i++) {
    const sp = 0.012 + hash(i, 1) * 0.02;
    const x = (((hash(i, 2) + anim.clock * sp * (0.5 + hash(i, 5))) % 1) + 1) % 1 * W + Math.sin(anim.clock * 0.5 + i) * tileSize * 0.15;
    const y = (((hash(i, 3) - anim.clock * sp * 0.6) % 1) + 1) % 1 * H + Math.cos(anim.clock * 0.4 + i * 2) * tileSize * 0.1;
    canvas.drawRect(rect(x, y, Math.max(1.5, tileSize * 0.04), Math.max(1.5, tileSize * 0.04)), mote);
  }
};
