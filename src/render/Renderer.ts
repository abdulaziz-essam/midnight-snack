import { Skia, type SkPicture } from '@shopify/react-native-skia';
import { PALETTE, SCREEN_FX } from '../constants/render';
import type { Game } from '../game/Game';
import type { Vec } from '../game/types';
import { Animator } from './Animator';
import { drawCookieGlints, drawCookies, drawDust, drawExit, drawParticles, drawPlayerPath } from './items';
import { computeLayout, screenToWorld } from './layout';
import { drawConeTints, drawDarkness, drawPostEffects } from './lighting';
import { fill, rect, stroke } from './paint';
import { easeOut, inkLine, rng } from './pencil';
import { drawRobot, drawRobotGlow } from './robot';
import { ScreenFx } from './ScreenFx';
import { StaticLayer } from './staticLayer';
import type { DrawContext, Layout } from './types';
import { buildVisionCone, drawVacuum, drawVacuumEye } from './vacuum';

const drawDesk = (w: number, h: number): SkPicture => {
  const rec = Skia.PictureRecorder();
  const c = rec.beginRecording(rect(0, 0, w, h));
  c.drawRect(rect(0, 0, w, h), fill(PALETTE.desk));
  const r = rng(5);
  for (let i = 0; i < Math.ceil(h / 14); i++) {
    const y = i * 14 + r() * 8;
    inkLine(c, 0, y, w, y + (r() - 0.5) * 10, i + 1, 24, 0.05, PALETTE.deskGrain);
  }
  for (let i = 0; i < 6; i++) {
    const x = r() * w, y = r() * h;
    c.drawOval(rect(x, y, 30 + r() * 50, 8 + r() * 10), stroke(PALETTE.deskDark, 1.5, 0.5));
  }
  return rec.finishRecordingAsPicture();
};

export class Renderer {
  private layout: Layout = { T: 32, ox: 0, oy: 0, w: 0, h: 0 };
  private readonly fx = new ScreenFx();
  private readonly staticLayer = new StaticLayer();
  private readonly anim = new Animator();
  private desk: { key: string; pic: SkPicture } | null = null;

  resize(w: number, h: number, game: Game) {
    this.layout = computeLayout(w, h, game.cols, game.rows);
  }

  toWorld(px: number, py: number): Vec {
    return screenToWorld(this.layout, px, py);
  }

  onSpotted() {
    this.fx.trigger(SCREEN_FX.spottedShake, SCREEN_FX.spottedFlash);
  }

  onCaught() {
    this.fx.trigger(SCREEN_FX.caughtShake, SCREEN_FX.caughtFlash);
  }

  draw(game: Game, dt: number): SkPicture {
    const { T, w, h, ox, oy } = this.layout;
    this.fx.update(dt, game.time);
    this.anim.update(game, dt);
    const { anim } = this;

    const recorder = Skia.PictureRecorder();
    const c = recorder.beginRecording(rect(0, 0, w, h));
    const ctx: DrawContext = { c, T, game, flicker: this.fx.flicker, anim, layout: this.layout };

    const key = `${Math.round(w)}x${Math.round(h)}`;
    if (!this.desk || this.desk.key !== key) this.desk = { key, pic: drawDesk(w, h) };
    c.drawPicture(this.desk.pic);

    const shake = this.fx.shakeOffset(T);
    // The whole board drops onto the desk like a sheet of paper, with a gentle springy settle.
    const pop = anim.boardPop();
    const settle = 0.92 + 0.08 * pop;
    const fade = easeOut(anim.popT / 0.45);
    const cx = (game.cols * T) / 2, cy = (game.rows * T) / 2;
    c.save();
    c.translate(ox + shake.x, oy + shake.y);
    c.translate(cx, cy);
    c.rotate((1 - pop) * -2.5, 0, 0);
    c.scale(settle, settle);
    c.translate(-cx, -cy);
    if (fade < 1) c.saveLayer(fadePaint(fade));
    c.drawPicture(this.staticLayer.get(game, T));

    const cones = game.guards.map((guard) => buildVisionCone(game, guard, T));
    drawExit(ctx);
    drawCookies(ctx);
    drawPlayerPath(ctx);
    game.guards.forEach((guard, i) => drawVacuum(ctx, guard, i));
    drawRobot(ctx);

    drawDarkness(ctx, cones);
    drawConeTints(ctx, cones);

    drawCookieGlints(ctx);
    game.guards.forEach((guard, i) => drawVacuumEye(ctx, guard, i));
    drawRobotGlow(ctx);
    drawDust(ctx);
    drawParticles(ctx);
    if (fade < 1) c.restore();
    c.restore();

    drawPostEffects(c, w, h, game, this.fx);
    return recorder.finishRecordingAsPicture();
  }
}

const fadePaint = (alpha: number) => {
  const p = Skia.Paint();
  p.setAlphaf(alpha);
  return p;
};
