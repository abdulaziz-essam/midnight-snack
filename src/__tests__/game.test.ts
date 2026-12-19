import { describe, expect, it, vi } from 'vitest';
import { Game } from '../game/engine/Game';
import type { GameEvent } from '../game/types';

describe('Game — initial state after load()', () => {
  it('starts in intro mode so the level card shows before play begins', () => {
    const game = new Game();
    game.load(0);
    expect(game.mode).toBe('intro');
  });

  it('resets spotted count and playTime when a level is reloaded', () => {
    const game = new Game();
    game.load(0);
    game.start();
    game.spotted = 3;
    game.playTime = 10;
    game.load(0);
    expect(game.spotted).toBe(0);
    expect(game.playTime).toBe(0);
  });

  it('increments version on each load so the renderer knows to discard its cache', () => {
    const game = new Game();
    game.load(0);
    const v1 = game.version;
    game.load(0);
    expect(game.version).toBeGreaterThan(v1);
  });

  it('exposes a levelCount that matches the number of defined levels', () => {
    const game = new Game();
    game.load(0);
    expect(game.levelCount).toBeGreaterThanOrEqual(2);
  });

  it('exposes non-zero rows and cols from the loaded map', () => {
    const game = new Game();
    game.load(0);
    expect(game.rows).toBeGreaterThan(0);
    expect(game.cols).toBeGreaterThan(0);
  });
});

describe('Game — mode transitions', () => {
  it('switches from intro to play when start() is called', () => {
    const game = new Game();
    game.load(0);
    game.start();
    expect(game.mode).toBe('play');
  });
});

describe('Game — event emitter', () => {
  it('fires a "loaded" event immediately after load()', () => {
    const game = new Game();
    const events: GameEvent[] = [];
    game.listen((e) => events.push(e));
    game.load(0);
    expect(events).toContain('loaded');
  });

  it('fires a "started" event when start() is called', () => {
    const game = new Game();
    const events: GameEvent[] = [];
    game.listen((e) => events.push(e));
    game.load(0);
    game.start();
    expect(events).toContain('started');
  });

  it('stops delivering events to a listener after it unsubscribes', () => {
    const game = new Game();
    const spy = vi.fn();
    const unsubscribe = game.listen(spy);
    game.load(0);
    spy.mockClear();
    unsubscribe();
    game.load(0); // should not reach spy
    expect(spy).not.toHaveBeenCalled();
  });
});

describe('Game — grid queries', () => {
  it('reports the top-left corner as a wall (every level has a wall border)', () => {
    const game = new Game();
    game.load(0);
    expect(game.isWall(0.5, 0.5)).toBe(true);
  });
});

describe('Game — cookie collection', () => {
  it('opens the exit once every cookie on the level is manually marked collected', () => {
    const game = new Game();
    game.load(0);
    game.cookies.forEach((c) => { c.collected = true; });
    expect(game.exitOpen).toBe(true);
  });

  it('counts only cookies that have been collected, not uncollected ones', () => {
    const game = new Game();
    game.load(0);
    game.cookies[0].collected = true;
    expect(game.cookiesGot).toBe(1);
  });
});

describe('Game — player path', () => {
  it('empties the player path when clearPath() is called', () => {
    const game = new Game();
    game.load(0);
    game.player.path = [{ x: 1, y: 1 }];
    game.clearPath();
    expect(game.player.path.length).toBe(0);
  });

  it('returns false from walkTo() when no open tile is reachable at all', () => {
    const game = new Game();
    // Replace the grid with a 1×1 all-wall grid that has no open tiles
    game.grid = { cells: [['#']], rows: 1, cols: 1 };
    expect(game.walkTo({ x: 0.5, y: 0.5 })).toBe(false);
  });
});

describe('Game — tick', () => {
  it('does not advance playTime while in intro mode (before the player starts)', () => {
    const game = new Game();
    game.load(0);
    game.tick(1);
    expect(game.playTime).toBe(0);
  });

  it('advances playTime each tick once the game is in play mode', () => {
    const game = new Game();
    game.load(0);
    game.start();
    game.tick(0.1);
    expect(game.playTime).toBeCloseTo(0.1);
  });

  it('advances game.time in both intro and play modes', () => {
    const game = new Game();
    game.load(0);
    game.tick(0.5);
    game.start();
    game.tick(0.5);
    expect(game.time).toBeCloseTo(1);
  });
});

describe('Game — star rating', () => {
  it('awards 3 stars when the player was never spotted', () => {
    const game = new Game();
    game.load(0);
    expect(game.stars).toBe(3);
  });

  it('drops to 1 star after being spotted many times', () => {
    const game = new Game();
    game.load(0);
    game.spotted = 5;
    expect(game.stars).toBe(1);
  });
});

describe('Game — nearestThreat', () => {
  it('returns Infinity when there are no guards on the level', () => {
    const game = new Game();
    game.load(0);
    game.guards = [];
    expect(game.nearestThreat()).toBe(Infinity);
  });
});
