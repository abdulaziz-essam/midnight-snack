import { PATH, PLAYER_START_ANGLE } from '../../constants/game';
import { canWalkStraight, findPath, isWalkable, nearestOpen, smoothPath, type Grid } from '../world/grid';
import { dist } from '../world/math';
import type { Player, Vec } from '../types';

export const createPlayer = (at: Vec): Player => ({ ...at, angle: PLAYER_START_ANGLE, facingX: 1, path: [] });

export const appendPathPoint = (grid: Grid, player: Player, p: Vec) => {
  const { path } = player;
  const last = path.at(-1) ?? { x: player.x, y: player.y };
  const d = dist(p, last);
  if (d < PATH.minStep || path.length > PATH.maxPoints) return;
  if (!isWalkable(grid, p.x, p.y) || !canWalkStraight(grid, last, p)) return;
  const n = Math.ceil(d / PATH.pointSpacing);
  for (let i = 1; i <= n; i++) {
    path.push({ x: last.x + ((p.x - last.x) * i) / n, y: last.y + ((p.y - last.y) * i) / n });
  }
};

export const routeTo = (grid: Grid, player: Player, p: Vec): Vec[] | null => {
  const target = nearestOpen(grid, p);
  if (!target) return null;
  const route = findPath(grid, player, target);
  if (!route.length) return null;
  route[route.length - 1] = target;
  return smoothPath(grid, player, route);
};
