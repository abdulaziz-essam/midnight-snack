import { BOSS } from '../../constants/game';
import { hasLineOfSight, isWall, tileAt, TILE, type Grid } from '../world/grid';
import { angleDiff, dist, turnTo } from '../world/math';
import type { Boss, Vec } from '../types';

export interface BossWorld {
  grid: Grid;
  player: Vec;
  playerHidden: boolean;
  /** 0 to 1: how many cookies are already taken. The boss gets faster as it grows. */
  progress: number;
}

export interface BossStepResult {
  spotted: boolean;
  caught: boolean;
}

export const createBoss = (at: Vec, socket: Vec): Boss => ({
  ...at,
  angle: Math.PI / 2,
  phase: 'sweep',
  timer: BOSS.firstSweep,
  sightTime: 0,
  chargeX: 0,
  chargeY: 0,
  travelled: 0,
  socket,
});

/** True while the big beam is on. */
export const bossBeamOn = (boss: Boss) => boss.phase === 'sweep' || boss.phase === 'windup' || boss.phase === 'charge';

export const bossSees = (grid: Grid, boss: Boss, target: Vec, hidden: boolean) => {
  if (hidden || !bossBeamOn(boss)) return false;
  if (dist(boss, target) > BOSS.range) return false;
  if (Math.abs(angleDiff(boss.angle, Math.atan2(target.y - boss.y, target.x - boss.x))) > BOSS.halfAngle) return false;
  return hasLineOfSight(grid, boss, target);
};

const blockedAhead = (grid: Grid, boss: Boss) => {
  const px = boss.x + boss.chargeX * BOSS.radius;
  const py = boss.y + boss.chargeY * BOSS.radius;
  return isWall(grid, px, py) || tileAt(grid, px, py) === TILE.hide;
};

export const stepBoss = (boss: Boss, world: BossWorld, dt: number): BossStepResult => {
  let spotted = false;
  if (boss.phase === 'dead') return { spotted, caught: false };

  if (boss.phase === 'sweep') {
    boss.angle += BOSS.sweepRate * (1 + BOSS.speedUp * world.progress) * dt;
    if (bossSees(world.grid, boss, world.player, world.playerHidden)) {
      if (boss.sightTime === 0) spotted = true;
      boss.sightTime += dt;
    } else {
      boss.sightTime = Math.max(0, boss.sightTime - dt * 1.5);
    }
    boss.timer -= dt;
    if (boss.timer <= 0) {
      boss.phase = 'windup';
      boss.timer = BOSS.windup;
      boss.sightTime = 0;
    }
  } else if (boss.phase === 'windup') {
    const aim = Math.atan2(world.player.y - boss.y, world.player.x - boss.x);
    boss.angle = turnTo(boss.angle, aim, dt * 5);
    boss.timer -= dt;
    if (boss.timer <= 0) {
      boss.phase = 'charge';
      boss.chargeX = Math.cos(boss.angle);
      boss.chargeY = Math.sin(boss.angle);
      boss.travelled = 0;
    }
  } else if (boss.phase === 'charge') {
    if (blockedAhead(world.grid, boss) || boss.travelled > BOSS.chargeMax) {
      boss.phase = 'stunned';
      boss.timer = BOSS.stunTime;
    } else {
      const step = BOSS.chargeSpeed * dt;
      boss.x += boss.chargeX * step;
      boss.y += boss.chargeY * step;
      boss.travelled += step;
    }
  } else if (boss.phase === 'stunned') {
    boss.timer -= dt;
    if (boss.timer <= 0) {
      boss.phase = 'sweep';
      boss.timer = BOSS.sweepDuration;
    }
  }

  const touched = !world.playerHidden && dist(boss, world.player) < BOSS.touchRadius;
  const burned = boss.sightTime >= BOSS.sightLimit;
  return { spotted, caught: touched || burned };
};
