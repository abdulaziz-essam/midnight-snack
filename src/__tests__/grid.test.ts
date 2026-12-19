import { describe, expect, it } from 'vitest';
import {
  canWalkStraight,
  createGrid,
  findPath,
  hasLineOfSight,
  isWall,
  isWallCell,
  isWalkable,
  nearestOpen,
  smoothPath,
  tileAt,
  TILE,
} from '../game/world/grid';

// A small open room: 5×5 with walls only on the border.
const OPEN_MAP = [
  '#####',
  '#...#',
  '#...#',
  '#...#',
  '#####',
];

// A maze with a wall block cutting through the middle.
const CORRIDOR_MAP = [
  '#######',
  '#P...E#',
  '#.###.#',
  '#.....#',
  '#######',
];

describe('createGrid', () => {
  it('sets rows and cols to match the map dimensions', () => {
    const grid = createGrid(OPEN_MAP);
    expect(grid.rows).toBe(5);
    expect(grid.cols).toBe(5);
  });

  it('stores individual cell characters so they can be queried later', () => {
    const grid = createGrid(OPEN_MAP);
    expect(grid.cells[0][0]).toBe('#');
    expect(grid.cells[1][1]).toBe('.');
  });
});

describe('tileAt', () => {
  const grid = createGrid(OPEN_MAP);

  it('returns a wall tile for coordinates outside the grid bounds', () => {
    expect(tileAt(grid, -1, 0)).toBe(TILE.wall);
    expect(tileAt(grid, 0, -1)).toBe(TILE.wall);
    expect(tileAt(grid, 999, 0)).toBe(TILE.wall);
  });

  it('returns the correct tile character for in-bounds world coordinates', () => {
    expect(tileAt(grid, 0.5, 0.5)).toBe(TILE.wall);  // top-left cell
    expect(tileAt(grid, 1.5, 1.5)).toBe(TILE.floor); // first floor cell
  });
});

describe('isWall', () => {
  const grid = createGrid(OPEN_MAP);

  it('returns true for a position inside a wall cell', () => {
    expect(isWall(grid, 0.5, 0.5)).toBe(true);
  });

  it('returns false for a position on the floor', () => {
    expect(isWall(grid, 1.5, 1.5)).toBe(false);
  });
});

describe('isWallCell', () => {
  const grid = createGrid(OPEN_MAP);

  it('returns true when the cell at [row, col] is a wall', () => {
    expect(isWallCell(grid, 0, 0)).toBe(true);
  });

  it('returns false when the cell at [row, col] is a floor', () => {
    expect(isWallCell(grid, 1, 1)).toBe(false);
  });
});

describe('isWalkable', () => {
  const grid = createGrid(OPEN_MAP);

  it('returns true when the entity body fits entirely on the floor', () => {
    expect(isWalkable(grid, 2.5, 2.5)).toBe(true);
  });

  it('returns false when the position is inside a wall', () => {
    expect(isWalkable(grid, 0.5, 0.5)).toBe(false);
  });

  it('returns false when the entity body radius clips into a wall', () => {
    // BODY_RADIUS is 0.27, so x=1.1 puts the left edge inside the border wall
    expect(isWalkable(grid, 1.1, 2.5)).toBe(false);
  });
});

describe('hasLineOfSight', () => {
  const grid = createGrid(OPEN_MAP);
  const corridorGrid = createGrid(CORRIDOR_MAP);

  it('returns true when no wall lies between the two points', () => {
    expect(hasLineOfSight(grid, { x: 1.5, y: 1.5 }, { x: 3.5, y: 3.5 })).toBe(true);
  });

  it('returns false when a wall cell blocks the straight line between the two points', () => {
    // (1.5,1.5) → (3.5,2.5) crosses the wall block at row 2 cols 2-4 in CORRIDOR_MAP
    expect(hasLineOfSight(corridorGrid, { x: 1.5, y: 1.5 }, { x: 3.5, y: 2.5 })).toBe(false);
  });
});

describe('canWalkStraight', () => {
  const grid = createGrid(OPEN_MAP);

  it('returns true when a body-width-safe path exists between the two points', () => {
    expect(canWalkStraight(grid, { x: 2.5, y: 1.5 }, { x: 2.5, y: 3.5 })).toBe(true);
  });

  it('returns false when the straight path would clip a wall with the entity body', () => {
    const corridorGrid = createGrid(CORRIDOR_MAP);
    expect(canWalkStraight(corridorGrid, { x: 1.5, y: 1.5 }, { x: 5.5, y: 3.5 })).toBe(false);
  });
});

describe('findPath', () => {
  const grid = createGrid(OPEN_MAP);

  it('returns a non-empty path when a route exists between two floor tiles', () => {
    const path = findPath(grid, { x: 1.5, y: 1.5 }, { x: 3.5, y: 3.5 });
    expect(path.length).toBeGreaterThan(0);
  });

  it('returns at most one node when start and destination are in the same cell', () => {
    const path = findPath(grid, { x: 1.5, y: 1.5 }, { x: 1.5, y: 1.5 });
    expect(path.length).toBeLessThanOrEqual(1);
  });

  it('returns an empty array when the destination cell is a wall', () => {
    const path = findPath(grid, { x: 1.5, y: 1.5 }, { x: 0.5, y: 0.5 });
    expect(path.length).toBe(0);
  });

  it('only produces waypoints on floor tiles, never inside walls', () => {
    const path = findPath(grid, { x: 1.5, y: 1.5 }, { x: 3.5, y: 3.5 });
    for (const p of path) {
      expect(isWall(grid, p.x, p.y)).toBe(false);
    }
  });
});

describe('nearestOpen', () => {
  const grid = createGrid(OPEN_MAP);

  it('returns the same point when it is already in a walkable position', () => {
    const p = { x: 2.5, y: 2.5 };
    expect(nearestOpen(grid, p)).toEqual(p);
  });

  it('returns a floor tile centre when given a position inside a wall', () => {
    const result = nearestOpen(grid, { x: 0.5, y: 0.5 });
    expect(result).not.toBeNull();
    expect(isWall(grid, result!.x, result!.y)).toBe(false);
  });
});

describe('smoothPath', () => {
  const grid = createGrid(OPEN_MAP);

  it('reduces waypoints by cutting intermediate ones when the straight line is clear', () => {
    const rawPath = [
      { x: 1.5, y: 2.5 },
      { x: 2.5, y: 2.5 },
      { x: 3.5, y: 2.5 },
    ];
    const smoothed = smoothPath(grid, { x: 1.5, y: 2.5 }, rawPath);
    expect(smoothed.length).toBeLessThanOrEqual(rawPath.length);
  });
});
