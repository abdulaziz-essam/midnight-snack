import {
  CATCH_RADIUS,
  CHASE_SPEED,
  GUARD,
  PATROL_SPEED,
  TOUCH_SIGHT_RANGE,
  VIEW_HALF_ANGLE,
  VIEW_RANGE,
} from '../constants/game';
import { findPath, hasLineOfSight, type Grid } from './grid';
import { angleDiff, dist, turnTo } from './math';
import { followRoute } from './movement';
import type { Guard, Vec } from './types';

export interface GuardWorld {
  grid: Grid;
  player: Vec;
  playerHidden: boolean;
  time: number;
}

export interface GuardStepResult {
  spotted: boolean;
  caught: boolean;
}

export const routeFor = (grid: Grid, from: Vec, to: Vec) => {
  const route = findPath(grid, from, to);
  if (route.length > 1) route.shift();
  return route;
};

export const createGuard = (grid: Grid, waypoints: Vec[]): Guard => {
  const guard: Guard = {
    ...waypoints[0],
    a: 0,
    wps: waypoints,
    wi: 1 % waypoints.length,
    route: [],
    state: 'patrol',
    wait: GUARD.startWait,
    baseA: 0,
    repath: 0,
    lost: 0,
    last: null,
  };
  guard.route = routeFor(grid, guard, guard.wps[guard.wi]);
  if (guard.route.length) {
    guard.a = guard.baseA = Math.atan2(guard.route[0].y - guard.y, guard.route[0].x - guard.x);
  }
  return guard;
};

export const canSee = (grid: Grid, guard: Guard, target: Vec, targetHidden: boolean) => {
  if (targetHidden) return false;
  const d = dist(guard, target);
  if (d < TOUCH_SIGHT_RANGE) return true;
  if (d > VIEW_RANGE) return false;
  if (Math.abs(angleDiff(guard.a, Math.atan2(target.y - guard.y, target.x - guard.x))) > VIEW_HALF_ANGLE) return false;
  return hasLineOfSight(grid, guard, target);
};

const startChase = (guard: Guard) => {
  guard.state = 'chase';
  guard.repath = 0;
};

const startSearch = (guard: Guard) => {
  guard.state = 'search';
  guard.wait = GUARD.searchTime;
  guard.baseA = guard.a;
};

const stepPatrol = (guard: Guard, world: GuardWorld, dt: number) => {
  if (guard.wait > 0) {
    const { speed, arc, rate } = GUARD.patrolLook;
    guard.wait -= dt;
    guard.a = turnTo(guard.a, guard.baseA + Math.sin(world.time * speed) * arc, dt * rate);
    return;
  }
  followRoute(guard, guard.route, PATROL_SPEED, dt);
  if (!guard.route.length) {
    guard.wi = (guard.wi + 1) % guard.wps.length;
    guard.route = routeFor(world.grid, guard, guard.wps[guard.wi]);
    guard.wait = GUARD.patrolPause;
    guard.baseA = guard.a;
  }
};

const stepChase = (guard: Guard, world: GuardWorld, sees: boolean, dt: number) => {
  guard.repath -= dt;
  if (guard.repath <= 0 && guard.last) {
    guard.route = routeFor(world.grid, guard, guard.last);
    guard.repath = GUARD.repathInterval;
  }
  followRoute(guard, guard.route, CHASE_SPEED, dt);
  if (!sees) {
    guard.lost += dt;
    if (guard.lost > GUARD.loseTime || !guard.route.length) startSearch(guard);
  }
};

const stepSearch = (guard: Guard, world: GuardWorld, dt: number) => {
  const { speed, arc, rate } = GUARD.searchLook;
  guard.wait -= dt;
  guard.a = turnTo(guard.a, guard.baseA + Math.sin(world.time * speed) * arc, dt * rate);
  if (guard.wait <= 0) {
    guard.state = 'patrol';
    guard.route = routeFor(world.grid, guard, guard.wps[guard.wi]);
  }
};

export const stepGuard = (guard: Guard, world: GuardWorld, dt: number): GuardStepResult => {
  const sees = canSee(world.grid, guard, world.player, world.playerHidden);
  let spotted = false;
  if (sees) {
    if (guard.state !== 'chase') {
      startChase(guard);
      spotted = true;
    }
    guard.last = { x: world.player.x, y: world.player.y };
    guard.lost = 0;
  }
  if (guard.state === 'patrol') stepPatrol(guard, world, dt);
  else if (guard.state === 'chase') stepChase(guard, world, sees, dt);
  else stepSearch(guard, world, dt);
  const caught = !world.playerHidden && dist(guard, world.player) < CATCH_RADIUS;
  return { spotted, caught };
};
