import { BODY_RADIUS, LINE_OF_SIGHT_STEP } from '../../constants/game';
import { dist, tileCenter } from './math';
import type { Vec } from '../types';

export const TILE = {
  wall: '#',
  floor: '.',
  player: 'P',
  cookie: 'C',
  hide: 'H',
  exit: 'E',
  socket: 'S',
} as const;

export interface Grid {
  cells: string[][];
  rows: number;
  cols: number;
}

export const createGrid = (map: string[]): Grid => {
  const cells = map.map((row) => [...row]);
  return { cells, rows: cells.length, cols: cells[0].length };
};

export const tileAt = (grid: Grid, x: number, y: number) => {
  const r = Math.floor(y), c = Math.floor(x);
  return r < 0 || r >= grid.rows || c < 0 || c >= grid.cols ? TILE.wall : grid.cells[r][c];
};

export const isWall = (grid: Grid, x: number, y: number) => tileAt(grid, x, y) === TILE.wall;

export const isWallCell = (grid: Grid, row: number, col: number) => isWall(grid, col + 0.5, row + 0.5);

export const isWalkable = (grid: Grid, x: number, y: number) => {
  const R = BODY_RADIUS;
  return !isWall(grid, x - R, y - R) && !isWall(grid, x + R, y - R) && !isWall(grid, x - R, y + R) && !isWall(grid, x + R, y + R);
};

export const segmentClear = (a: Vec, b: Vec, test: (x: number, y: number) => boolean) => {
  const n = Math.max(1, Math.ceil(dist(a, b) / LINE_OF_SIGHT_STEP));
  for (let i = 1; i <= n; i++) {
    const k = i / n;
    if (!test(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k)) return false;
  }
  return true;
};

export const hasLineOfSight = (grid: Grid, a: Vec, b: Vec) => segmentClear(a, b, (x, y) => !isWall(grid, x, y));

export const canWalkStraight = (grid: Grid, a: Vec, b: Vec) => segmentClear(a, b, (x, y) => isWalkable(grid, x, y));

export const rayLength = (grid: Grid, origin: Vec, angle: number, maxLength: number, step: number) => {
  let d = 0;
  while (d < maxLength && !isWall(grid, origin.x + Math.cos(angle) * d, origin.y + Math.sin(angle) * d)) d += step;
  return d;
};

const NEIGHBOURS = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;

export const findPath = (grid: Grid, from: Vec, to: Vec): Vec[] => {
  const { cols } = grid;
  const sr = Math.floor(from.y), sc = Math.floor(from.x), tr = Math.floor(to.y), tc = Math.floor(to.x);
  const key = (r: number, c: number) => r * cols + c;
  const prev = new Map<number, number>([[key(sr, sc), -1]]);
  const queue: [number, number][] = [[sr, sc]];
  while (queue.length) {
    const [r, c] = queue.shift()!;
    if (r === tr && c === tc) break;
    for (const [dr, dc] of NEIGHBOURS) {
      const nr = r + dr, nc = c + dc;
      if (isWallCell(grid, nr, nc) || prev.has(key(nr, nc))) continue;
      prev.set(key(nr, nc), key(r, c));
      queue.push([nr, nc]);
    }
  }
  if (!prev.has(key(tr, tc))) return [];
  const out: Vec[] = [];
  for (let k = key(tr, tc); k !== -1; k = prev.get(k)!) out.push(tileCenter(k % cols, Math.floor(k / cols)));
  return out.reverse();
};

export const nearestOpen = (grid: Grid, p: Vec): Vec | null => {
  if (!isWall(grid, p.x, p.y)) {
    return isWalkable(grid, p.x, p.y) ? { x: p.x, y: p.y } : tileCenter(Math.floor(p.x), Math.floor(p.y));
  }
  let best: Vec | null = null;
  let bestD = Infinity;
  for (let r = 0; r < grid.rows; r++) {
    for (let c = 0; c < grid.cols; c++) {
      if (grid.cells[r][c] === TILE.wall) continue;
      const center = tileCenter(c, r);
      const d = dist(center, p);
      if (d < bestD) { bestD = d; best = center; }
    }
  }
  return best;
};

export const smoothPath = (grid: Grid, from: Vec, points: Vec[]): Vec[] => {
  const out: Vec[] = [];
  let cursor = from;
  let i = 0;
  while (i < points.length) {
    let j = points.length - 1;
    while (j > i && !canWalkStraight(grid, cursor, points[j])) j--;
    out.push(points[j]);
    cursor = points[j];
    i = j + 1;
  }
  return out;
};
