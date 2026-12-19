import { Skia, type SkPicture } from '@shopify/react-native-skia';
import { PALETTE, SCREEN_FX } from '../constants/render';
import type { Game } from '../game/engine/Game';
import type { Vec } from '../game/types';
import { Animator } from './Animator';
import { buildBossCone, drawBoss, drawBossCord, drawBossEye } from './boss';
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
  const canvas = rec.beginRecording(rect(0, 0, w, h));
  canvas.drawRect(rect(0, 0, w, h), fill(PALETTE.desk));
  const r = rng(5);
  for (let i = 0; i < Math.ceil(h / 14); i++) {
    const y = i * 14 + r() * 8;
    inkLine(canvas, 0, y, w, y + (r() - 0.5) * 10, i + 1, 24, 0.05, PALETTE.deskGrain);
  }
  for (let i = 0; i < 6; i++) {
    const x = r() * w, y = r() * h;
    canvas.drawOval(rect(x, y, 30 + r() * 50, 8 + r() * 10), stroke(PALETTE.deskDark, 1.5, 0.5));
  }
  return rec.finishRecordingAsPicture();
};

export class Renderer {
  private layout: Layout = { tileSize: 32, offsetX: 0, offsetY: 0, width: 0, height: 0 };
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
    const { tileSize, width, height, offsetX, offsetY } = this.layout;
    this.fx.update(dt, game.time);
    this.anim.update(game, dt);
    const { anim } = this;

    const recorder = Skia.PictureRecorder();
    const canvas = recorder.beginRecording(rect(0, 0, width, height));
    const ctx: DrawContext = { canvas, tileSize, game, flicker: this.fx.flicker, anim, layout: this.layout };

    const key = `${Math.round(width)}x${Math.round(height)}`;
    if (!this.desk || this.desk.key !== key) this.desk = { key, pic: drawDesk(width, height) };
    canvas.drawPicture(this.desk.pic);

    const shake = this.fx.shakeOffset(tileSize);
    // The whole board drops onto the desk like a sheet of paper, with a gentle springy settle.
    const pop = anim.boardPop();
    const settle = 0.92 + 0.08 * pop;
    const fade = easeOut(anim.popT / 0.45);
    const cx = (game.cols * tileSize) / 2, cy = (game.rows * tileSize) / 2;
    canvas.save();
    canvas.translate(offsetX + shake.x, offsetY + shake.y);
    canvas.translate(cx, cy);
    canvas.rotate((1 - pop) * -2.5, 0, 0);
    canvas.scale(settle, settle);
    canvas.translate(-cx, -cy);
    if (fade < 1) canvas.saveLayer(fadePaint(fade));
    canvas.drawPicture(this.staticLayer.get(game, tileSize));

    const cones = game.guards.map((guard) => buildVisionCone(game, guard, tileSize));
    const bossCone = buildBossCone(game, tileSize);
    drawExit(ctx);
    drawBossCord(ctx);
    drawCookies(ctx);
    drawPlayerPath(ctx);
    game.guards.forEach((guard, i) => drawVacuum(ctx, guard, i));
    drawBoss(ctx);
    drawRobot(ctx);

    drawDarkness(ctx, cones, bossCone);
    drawConeTints(ctx, cones, bossCone);

    drawCookieGlints(ctx);
    game.guards.forEach((guard, i) => drawVacuumEye(ctx, guard, i));
    drawBossEye(ctx);
    drawRobotGlow(ctx);
    drawDust(ctx);
    drawParticles(ctx);
    if (fade < 1) canvas.restore();
    canvas.restore();

    drawPostEffects(canvas, width, height, game, this.fx);
    return recorder.finishRecordingAsPicture();
  }
}

const fadePaint = (alpha: number) => {
  const p = Skia.Paint();
  p.setAlphaf(alpha);
  return p;
};
