import { createGrid, TILE, type Grid } from './grid';
import { createGuard } from './guards';
import { tileCenter } from './math';
import { createPlayer } from './player';
import type { Cookie, Guard, Level, Player, Vec } from './types';

export interface LevelState {
  grid: Grid;
  cookies: Cookie[];
  exitPos: Vec;
  player: Player;
  guards: Guard[];
}

export const buildLevel = (level: Level): LevelState => {
  const grid = createGrid(level.map);
  const cookies: Cookie[] = [];
  let exitPos: Vec = { x: 0, y: 0 };
  let player = createPlayer({ x: 0, y: 0 });

  grid.cells.forEach((row, r) =>
    row.forEach((ch, c) => {
      const p = tileCenter(c, r);
      if (ch === TILE.cookie) cookies.push({ ...p, collected: false });
      if (ch === TILE.player) player = createPlayer(p);
      if (ch === TILE.exit) exitPos = p;
    }),
  );

  const guards = level.guards.map((waypoints) =>
    createGuard(grid, waypoints.map(([r, c]) => tileCenter(c, r))),
  );

  return { grid, cookies, exitPos, player, guards };
};
