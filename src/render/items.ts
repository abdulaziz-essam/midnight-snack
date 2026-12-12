import { Skia } from '@shopify/react-native-skia';
import { PALETTE } from '../constants/render';
import { hash, TAU } from '../game/math';
import { fill, glow, oval, rect, stroke, thin } from './paint';
import { circlePts, cut, ellipsePts, INK, inkLine, layer, rrectPts, sprite } from './pencil';
import type { DrawContext } from './types';

const doorFrame = (T: number) =>
  sprite(`doorframe|${T.toFixed(1)}`, T, (cv) => {
    cut(cv, rrectPts(-T * 0.38, -T * 0.42, T * 0.76, T * 0.84, T * 0.08), PALETTE.doorFrame, { T, seed: 11, lw: thin(T, 0.04) });
    layer(cv, rrectPts(-T * 0.3, -T * 0.34, T * 0.6, T * 0.68, T * 0.05), PALETTE.doorPanel, { T, seed: 12, shade: true });
  });

const doorFlap = (T: number, open: boolean) =>
  sprite(`doorflap|${T.toFixed(1)}|${open}`, T, (cv) => {
    layer(cv, rrectPts(0, -T * 0.3, T * 0.6, T * 0.6, T * 0.04), open ? PALETTE.doorOpen : PALETTE.doorLocked, { T, seed: 13, shade: true });
    cv.drawCircle(T * 0.5, 0, T * 0.03, fill(INK));
    inkLine(cv, T * 0.1, -T * 0.05, T * 0.46, -T * 0.05, 14, T, 0.02);
    inkLine(cv, T * 0.1, T * 0.1, T * 0.46, T * 0.1, 15, T, 0.02);
  });

export const drawExit = ({ c, T, game, anim }: DrawContext) => {
  const x = game.exitPos.x * T, y = game.exitPos.y * T;
  const pop = Math.max(0.001, anim.pop(1));
  c.save();
  c.translate(x, y);
  c.scale(pop, pop);
  c.drawPicture(doorFrame(T));
  // The flap hinges on the left edge and swings open on a soft spring.
  const open = Math.min(1.15, Math.max(-0.1, anim.doorOpen));
  const sway = game.exitOpen ? Math.sin(anim.clock * 1.7) * 0.035 : 0;
  const angle = Math.min(1.2, Math.max(0, open * 1.15 + sway));
  if (open > 0.02) {
    c.drawRect(rect(-T * 0.3, -T * 0.34, T * 0.6, T * 0.68), fill(PALETTE.doorLight, 0.85 * Math.min(1, open)));
  }
  c.save();
  c.translate(-T * 0.3, 0);
  c.scale(Math.max(0.08, Math.cos(angle)), 1 - angle * 0.06);
  c.drawPicture(doorFlap(T, game.exitOpen));
  c.restore();
  c.restore();
};

const cookieSprite = (T: number, kx: number, ky: number) =>
  sprite(`cookie|${T.toFixed(1)}|${kx}|${ky}`, T, (cv) => {
    cut(cv, circlePts(0, 0, T * 0.23, 14), PALETTE.cookie, { T, seed: Math.floor(kx * 7 + ky * 13), lw: thin(T, 0.04) });
    for (let i = 0; i < 4; i++) {
      const a = hash(kx, ky, i + 20) * TAU, d = T * (0.05 + hash(kx, ky, i + 30) * 0.11);
      layer(cv, ellipsePts(Math.cos(a) * d, Math.sin(a) * d, T * 0.04, T * 0.033, 7), PALETTE.chip, { T, seed: i + 3, lw: 1 });
    }
  });

export const drawCookies = ({ c, T, game, anim }: DrawContext) => {
  game.cookies.forEach((k, i) => {
    const collect = anim.cookieCollect(i);
    if (k.got && collect >= 1) return;
    let scale = Math.max(0.001, anim.pop(3 + i));
    let lift = 0, alpha = 1;
    if (k.got) {
      scale = collect < 0.3 ? 1 + (collect / 0.3) * 0.35 : 1.35 * Math.pow(1 - (collect - 0.3) / 0.7, 2);
      lift = -collect * T * 0.45;
      alpha = 1 - collect * 0.6;
    }
    const bob = Math.sin(anim.clock * 1.8 + i * 1.3) * T * 0.022;
    const x = k.x * T, y = k.y * T + bob + lift;
    oval(c, x + T * 0.03, k.y * T + T * 0.2, T * 0.18 * scale, T * 0.05 * scale, fill('#000000', 0.25 * alpha));
    c.save();
    c.translate(x, y);
    c.rotate(Math.sin(anim.clock * 1.2 + i) * 4, 0, 0);
    c.scale(scale, scale);
    if (alpha < 1) c.saveLayer(Skia.Paint().copy());
    c.drawPicture(cookieSprite(T, k.x, k.y));
    if (alpha < 1) c.restore();
    c.restore();
  });
};

export const drawCookieGlints = ({ c, T, game, anim }: DrawContext) => {
  game.cookies.forEach((k, i) => {
    if (k.got) return;
    const x = k.x * T, y = k.y * T + Math.sin(anim.clock * 1.8 + i * 1.3) * T * 0.022;
    const phase = (anim.clock * 0.45 + k.x * 0.37) % 2.6;
    const a = phase < 0.8 ? Math.sin((phase / 0.8) * Math.PI) : 0;
    c.drawCircle(x, y, T * 0.28, glow(PALETTE.cookieGlow, T * 0.15, 0.1 + a * 0.28));
    if (a <= 0.05) return;
    const s = T * 0.16 * a;
    const sparkle = stroke(PALETTE.glint, thin(T, 0.025), a);
    c.drawLine(x + T * 0.1 - s, y - T * 0.1, x + T * 0.1 + s, y - T * 0.1, sparkle);
    c.drawLine(x + T * 0.1, y - T * 0.1 - s, x + T * 0.1, y - T * 0.1 + s, sparkle);
  });
};

export const drawPlayerPath = ({ c, T, game, anim }: DrawContext) => {
  const { path } = game.player;
  if (!path.length) return;
  const pb = Skia.PathBuilder.Make();
  pb.moveTo(game.player.x * T, game.player.y * T);
  for (const p of path) pb.lineTo(p.x * T, p.y * T);
  const dash = stroke(INK, Math.max(1.5, T * 0.045), 0.6).copy();
  dash.setPathEffect(Skia.PathEffect.MakeDash([T * 0.1, T * 0.16], -anim.clock * T * 0.35));
  c.drawPath(pb.build(), dash);
  const end = path[path.length - 1];
  const ex = end.x * T, ey = end.y * T, r = T * (0.11 + Math.sin(anim.clock * 3) * 0.015);
  const mark = stroke(PALETTE.ring, thin(T, 0.05), 0.85);
  c.drawLine(ex - r, ey - r, ex + r, ey + r, mark);
  c.drawLine(ex - r, ey + r, ex + r, ey - r, mark);
};

export const drawParticles = ({ c, T, game }: DrawContext) => {
  for (const p of game.particles) {
    const a = Math.min(1, (p.life / p.max) * 1.5);
    const x = p.x * T, y = p.y * T;
    if (p.kind === 'text') {
      const r = T * 0.3 * (1.6 - a);
      c.drawPath(circlePath(x, y, r, p.rot), stroke(PALETTE.ring, thin(T, 0.05), a * 0.8));
    } else if (p.kind === 'star') {
      const s = T * 0.09 * a;
      const ink = stroke(INK, thin(T, 0.03), a);
      c.save();
      c.translate(x, y);
      c.rotate((1 - a) * 160 + p.rot * 20, 0, 0);
      c.drawLine(-s, 0, s, 0, ink);
      c.drawLine(0, -s, 0, s, ink);
      c.restore();
    } else {
      c.save();
      c.translate(x, y);
      c.rotate((1 - a) * 220 + p.rot * 30, 0, 0);
      c.drawRect(rect(-T * 0.03, -T * 0.03, T * 0.06 * a + 1, T * 0.05 * a + 1), fill(PALETTE.cookie, a));
      c.restore();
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
export const drawDust = ({ c, T, game, anim }: DrawContext) => {
  const W = game.cols * T, H = game.rows * T;
  const mote = fill('#fff2c0', 0.5);
  for (let i = 0; i < 18; i++) {
    const sp = 0.012 + hash(i, 1) * 0.02;
    const x = (((hash(i, 2) + anim.clock * sp * (0.5 + hash(i, 5))) % 1) + 1) % 1 * W + Math.sin(anim.clock * 0.5 + i) * T * 0.15;
    const y = (((hash(i, 3) - anim.clock * sp * 0.6) % 1) + 1) % 1 * H + Math.cos(anim.clock * 0.4 + i * 2) * T * 0.1;
    c.drawRect(rect(x, y, Math.max(1.5, T * 0.04), Math.max(1.5, T * 0.04)), mote);
  }
};
