import { FLICKER, SCREEN_FX } from '../constants/render';

const approach = (v: number, target: number, rate: number, dt: number) => v + (target - v) * (1 - Math.exp(-rate * dt));

export class ScreenFx {
  shake = 0;
  flash = 0;
  flicker = 1;
  private flickerTimer = 0;
  private flickerTarget = 1;
  private clock = 0;

  trigger(shake: number, flash: number) {
    this.shake = Math.max(this.shake, shake);
    this.flash = Math.max(this.flash, flash);
  }

  update(dt: number, time: number) {
    this.clock += dt;
    this.shake = Math.max(0, this.shake - dt * 0.9);
    this.flash = Math.max(0, this.flash - dt * SCREEN_FX.flashFade);
    if (this.flickerTimer > 0) {
      this.flickerTimer -= dt;
    } else {
      this.flickerTarget = FLICKER.steady + Math.sin(time * FLICKER.waverSpeed) * FLICKER.waver;
      if (Math.random() < dt * FLICKER.chancePerSecond) {
        this.flickerTimer = FLICKER.minDuration + Math.random() * FLICKER.durationJitter;
        this.flickerTarget = FLICKER.dimMin + Math.random() * FLICKER.dimJitter;
      }
    }
    // Ease toward the target so the lamp breathes instead of strobing.
    this.flicker = approach(this.flicker, this.flickerTarget, FLICKER.smoothing, dt);
  }

  /** A soft, decaying wobble rather than random jumps. */
  shakeOffset(T: number) {
    const amount = this.shake * this.shake * T * SCREEN_FX.shakeAmount;
    return { x: Math.sin(this.clock * 31) * amount, y: Math.cos(this.clock * 37) * amount };
  }
}
