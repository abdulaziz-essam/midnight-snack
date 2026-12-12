import { BlendMode, Skia, type SkCanvas, type SkPath, type SkPicture } from '@shopify/react-native-skia';
import { VIEW_RANGE } from '../constants/game';
import { CONE_TINT, LIGHTING, PALETTE } from '../constants/render';
import type { Game } from '../game/Game';
import type { Guard } from '../game/types';
import { fill, radial, rect } from './paint';
import { grainPicture } from './pencil';
import type { ScreenFx } from './ScreenFx';
import type { DrawContext } from './types';

const cutPaint = () => {
  const p = Skia.Paint();
  p.setAntiAlias(true);
  p.setBlendMode(BlendMode.DstOut);
  return p;
};

/** The night: a deep ink wash over the desk, cut away by lamp, pet-door light and vacuum beams. */
export const drawDarkness = ({ c, T, game, flicker, layout }: DrawContext, cones: SkPath[]) => {
  const { ox, oy, w, h } = layout;
  c.saveLayer();
  c.drawRect(rect(-ox - w * 0.3, -oy - h * 0.3, w * 1.6, h * 1.6), fill(PALETTE.night, LIGHTING.darkness));
  const cutter = cutPaint();

  const { x, y } = game.player;
  const lampR = T * LIGHTING.lampRadius * flicker;
  cutter.setShader(radial(x * T, y * T, lampR, [['rgba(0,0,0,1)', 0], ['rgba(0,0,0,0.85)', 0.45], ['rgba(0,0,0,0)', 1]]));
  c.drawCircle(x * T, y * T, lampR, cutter);

  game.guards.forEach((guard, i) => {
    cutter.setShader(radial(guard.x * T, guard.y * T, VIEW_RANGE * T, [['rgba(0,0,0,0.95)', 0], ['rgba(0,0,0,0.6)', 0.6], ['rgba(0,0,0,0)', 1]]));
    c.drawPath(cones[i], cutter);
  });

  if (game.exitOpen) {
    const r = T * LIGHTING.exitGlowRadius;
    cutter.setShader(radial(game.exitPos.x * T, game.exitPos.y * T, r, [['rgba(0,0,0,0.9)', 0], ['rgba(0,0,0,0)', 1]]));
    c.drawCircle(game.exitPos.x * T, game.exitPos.y * T, r, cutter);
  }
  c.restore();
};

export const drawConeTints = ({ c, T, game }: DrawContext, cones: SkPath[]) => {
  game.guards.forEach((guard: Guard, i) => {
    const rgb = CONE_TINT[guard.state];
    const tint = Skia.Paint();
    tint.setAntiAlias(true);
    tint.setBlendMode(BlendMode.Plus);
    tint.setShader(radial(guard.x * T, guard.y * T, VIEW_RANGE * T, [[`rgba(${rgb},0.26)`, 0], [`rgba(${rgb},0.08)`, 0.7], [`rgba(${rgb},0)`, 1]]));
    c.drawPath(cones[i], tint);
  });
};

const drawVignette = (c: SkCanvas, w: number, h: number) => {
  const p = Skia.Paint();
  p.setShader(radial(w / 2, h / 2, Math.max(w, h) * 0.8, [['rgba(20,10,4,0)', 0.5], ['rgba(20,10,4,0.4)', 1]]));
  c.drawRect(rect(0, 0, w, h), p);
};

const drawDangerPulse = (c: SkCanvas, w: number, h: number, game: Game, fx: ScreenFx) => {
  const threat = game.mode === 'play' ? Math.max(0, 1 - game.nearestThreat() / LIGHTING.threatRange) : 0;
  const pulse = threat * (0.5 + 0.5 * Math.sin(game.time * 4)) * 0.16 + fx.flash * 0.35;
  if (pulse > 0.005) {
    const p = Skia.Paint();
    p.setShader(radial(w / 2, h / 2, Math.max(w, h) * 0.7, [['rgba(156,47,37,0)', 0.3], ['rgba(156,47,37,1)', 1]]));
    p.setAlphaf(Math.min(1, pulse));
    c.drawRect(rect(0, 0, w, h), p);
  }
};

let grain: { key: string; pic: SkPicture } | null = null;

export const drawPostEffects = (c: SkCanvas, w: number, h: number, game: Game, fx: ScreenFx) => {
  drawVignette(c, w, h);
  const key = `${Math.round(w)}x${Math.round(h)}`;
  if (!grain || grain.key !== key) grain = { key, pic: grainPicture(w, h, 4) };
  c.drawPicture(grain.pic);
  drawDangerPulse(c, w, h, game, fx);
};
