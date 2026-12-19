import { BOSS, EXIT_RADIUS, HAPPY_DURATION, INPUT, PICKUP_RADIUS, PLAYER_SPEED } from '../../constants/game';
import { createGrid, isWall, TILE, tileAt, type Grid } from '../world/grid';
import { stepBoss } from '../entities/boss';
import { stepGuard } from '../entities/guards';
import { buildLevel } from './level';
import { LEVELS } from '../data/levels';
import { dist } from '../world/math';
import { followRoute } from '../world/movement';
import { createBurst, stepParticles } from '../entities/particles';
import { appendPathPoint, createPlayer, routeTo } from '../entities/player';
import { starsForSpotted } from '../rules/scoring';
import type { Boss, Cookie, GameEvent, Guard, Level, Mode, Particle, Player, Vec } from '../types';

type Listener = (event: GameEvent) => void;

export class Game {
  levelIndex = 0;
  level: Level = LEVELS[0];
  grid: Grid = createGrid(['#']);
  version = 0;
  cookies: Cookie[] = [];
  exitPos: Vec = { x: 0, y: 0 };
  player: Player = createPlayer({ x: 0, y: 0 });
  guards: Guard[] = [];
  boss: Boss | null = null;
  socketPos: Vec | null = null;
  particles: Particle[] = [];
  spotted = 0;
  time = 0;
  playTime = 0;
  happyUntil = 0;
  mode: Mode = 'intro';
  private listeners = new Set<Listener>();

  get rows() {
    return this.grid.rows;
  }

  get cols() {
    return this.grid.cols;
  }

  get levelCount() {
    return LEVELS.length;
  }

  get cookiesGot() {
    return this.cookies.filter((c) => c.collected).length;
  }

  get allCookies() {
    return this.cookies.every((c) => c.collected);
  }

  get exitOpen() {
    return this.allCookies && (!this.boss || this.boss.phase === 'dead');
  }

  get stars() {
    return starsForSpotted(this.spotted);
  }

  get isHappy() {
    return this.time < this.happyUntil;
  }

  get isChased() {
    return this.guards.some((g) => g.state === 'chase');
  }

  listen(listener: Listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(event: GameEvent) {
    for (const listener of this.listeners) listener(event);
  }

  load(index: number) {
    this.levelIndex = index;
    this.level = LEVELS[index];
    Object.assign(this, buildLevel(this.level));
    this.spotted = 0;
    this.time = 0;
    this.playTime = 0;
    this.happyUntil = 0;
    this.particles = [];
    this.mode = 'intro';
    this.version++;
    this.emit('loaded');
  }

  start() {
    this.mode = 'play';
    this.emit('started');
  }

  tileAt(x: number, y: number) {
    return tileAt(this.grid, x, y);
  }

  isWall(x: number, y: number) {
    return isWall(this.grid, x, y);
  }

  hidden() {
    return this.tileAt(this.player.x, this.player.y) === TILE.hide;
  }

  nearestThreat() {
    let best = Infinity;
    for (const g of this.guards) best = Math.min(best, dist(g, this.player));
    if (this.boss && this.boss.phase !== 'dead') best = Math.min(best, dist(this.boss, this.player) - 1);
    return best;
  }

  isNearPlayer(p: Vec) {
    return dist(p, this.player) < INPUT.nearPlayerRadius;
  }

  clearPath() {
    this.player.path = [];
  }

  addPathPoint(p: Vec) {
    appendPathPoint(this.grid, this.player, p);
  }

  walkTo(p: Vec) {
    const route = routeTo(this.grid, this.player, p);
    if (route) this.player.path = route;
    return route !== null;
  }

  tick(dt: number) {
    this.time += dt;
    if (this.mode !== 'play') return;
    this.playTime += dt;
    followRoute(this.player, this.player.path, PLAYER_SPEED, dt);
    this.collectCookies();
    this.updateGuards(dt);
    if (this.mode === 'play') this.updateBoss(dt);
    if (this.mode === 'play') this.checkPlug();
    if (this.mode === 'play' && this.exitOpen && dist(this.exitPos, this.player) < EXIT_RADIUS) this.finish('won');
  }

  stepParticles(dt: number) {
    this.particles = stepParticles(this.particles, dt);
  }

  private collectCookies() {
    for (const cookie of this.cookies) {
      if (cookie.collected || dist(cookie, this.player) >= PICKUP_RADIUS) continue;
      cookie.collected = true;
      this.happyUntil = this.time + HAPPY_DURATION;
      this.particles.push(...createBurst(cookie));
      this.emit(this.exitOpen ? 'unlocked' : 'pickup');
    }
  }

  private updateGuards(dt: number) {
    const world = { grid: this.grid, player: this.player, playerHidden: this.hidden(), time: this.time };
    for (const guard of this.guards) {
      const { spotted, caught } = stepGuard(guard, world, dt);
      if (spotted) {
        this.spotted++;
        this.emit('spotted');
      }
      if (caught) {
        this.finish('lost');
        return;
      }
    }
  }

  private updateBoss(dt: number) {
    const { boss } = this;
    if (!boss) return;
    const progress = this.cookies.length ? this.cookiesGot / this.cookies.length : 0;
    const { spotted, caught } = stepBoss(boss, { grid: this.grid, player: this.player, playerHidden: this.hidden(), progress }, dt);
    if (spotted) {
      this.spotted++;
      this.emit('spotted');
    }
    if (caught) this.finish('lost');
  }

  /** With every cookie taken, reaching the wall socket pulls the Big Upright's plug. */
  private checkPlug() {
    const { boss, socketPos } = this;
    if (!boss || boss.phase === 'dead' || !socketPos || !this.allCookies) return;
    if (dist(socketPos, this.player) >= BOSS.plugRadius) return;
    boss.phase = 'dead';
    this.happyUntil = this.time + HAPPY_DURATION;
    this.particles.push(...createBurst(boss));
    this.emit('unplugged');
  }

  private finish(result: 'won' | 'lost') {
    this.mode = result;
    this.emit(result);
  }
}
