import { ANIM } from '../constants/render';
import type { Game } from '../game/engine/Game';
import { springPop } from './pencil';

const approach = (v: number, target: number, rate: number, dt: number) => v + (target - v) * (1 - Math.exp(-rate * dt));

/** Visual-only motion state: eased walking, paper turning, door spring, pop-ups. Never touches game rules. */
export class Animator {
  walkBlend = 0;
  walkPhase = 0;
  facing = 1;
  lean = 0;
  doorOpen = 0;
  private doorVel = 0;
  popT = 0;
  private version = -1;
  gotAt: (number | null)[] = [];
  brush: number[] = [];
  clock = 0;

  update(game: Game, dt: number) {
    this.clock += dt;
    if (game.version !== this.version) {
      this.version = game.version;
      this.popT = 0;
      this.gotAt = game.cookies.map(() => null);
      this.brush = game.guards.map(() => 0);
      this.walkBlend = 0;
      this.walkPhase = 0;
      this.doorOpen = 0;
      this.doorVel = 0;
      this.facing = game.player.facingX || 1;
    }
    this.popT += dt;

    const p = game.player;
    const moving = p.path.length > 0 && !game.hidden();
    this.walkBlend = approach(this.walkBlend, moving ? 1 : 0, ANIM.walkEase, dt);
    this.walkPhase += dt * ANIM.walkRate * this.walkBlend;
    this.facing = approach(this.facing, p.facingX || 1, ANIM.turnEase, dt);
    this.lean = approach(this.lean, moving ? 1 : 0, 4, dt);

    // Pet door swings on a soft spring.
    const target = game.exitOpen ? 1 : 0;
    this.doorVel += ((target - this.doorOpen) * ANIM.doorSpring - this.doorVel * ANIM.doorDamp) * dt;
    this.doorOpen += this.doorVel * dt;

    game.cookies.forEach((k, i) => {
      if (k.collected && this.gotAt[i] === null) this.gotAt[i] = this.clock;
    });
    game.guards.forEach((g, i) => {
      const rate = g.state === 'chase' ? ANIM.brushSpinChase : ANIM.brushSpin;
      this.brush[i] = (this.brush[i] ?? 0) + dt * rate;
    });
  }

  /** Staggered springy pop for the n-th piece after a level loads. */
  pop(n: number) {
    return springPop(this.popT - 0.15 - n * ANIM.entityStagger);
  }

  /** 0 to 1 over the board's drop-in. */
  boardPop() {
    return springPop(this.popT / ANIM.boardPop * 1.1);
  }

  cookieCollect(i: number) {
    const at = this.gotAt[i];
    return at === null || at === undefined ? 0 : Math.min(1, (this.clock - at) / ANIM.cookieCollect);
  }
}
