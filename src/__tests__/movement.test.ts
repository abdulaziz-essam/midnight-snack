import { describe, expect, it } from 'vitest';
import { followRoute } from '../game/world/movement';
import type { Actor, Vec } from '../game/types';

function makeActor(x: number, y: number): Actor {
  return { x, y, angle: 0 };
}

describe('followRoute', () => {
  it('leaves the actor stationary when the route is empty', () => {
    const actor = makeActor(1, 1);
    followRoute(actor, [], 3, 0.016);
    expect(actor.x).toBe(1);
    expect(actor.y).toBe(1);
  });

  it('moves the actor toward the next waypoint proportional to speed × dt', () => {
    const actor = makeActor(0, 0);
    const route: Vec[] = [{ x: 1, y: 0 }];
    followRoute(actor, route, 1, 0.5); // step = 0.5
    expect(actor.x).toBeCloseTo(0.5);
    expect(actor.y).toBeCloseTo(0);
  });

  it('snaps to and removes the waypoint when the remaining step exceeds the distance', () => {
    const actor = makeActor(0, 0);
    const route: Vec[] = [{ x: 0.1, y: 0 }];
    followRoute(actor, route, 5, 0.1); // step = 0.5 >> 0.1
    expect(actor.x).toBeCloseTo(0.1);
    expect(route.length).toBe(0);
  });

  it('skips a zero-distance waypoint and spends the remaining step on the next one', () => {
    const actor = makeActor(1, 1);
    const route: Vec[] = [{ x: 1, y: 1 }, { x: 2, y: 1 }];
    followRoute(actor, route, 2, 0.5); // step = 1
    expect(actor.x).toBeGreaterThan(1);
  });

  it('consumes multiple waypoints in a single tick when the step budget is large enough', () => {
    const actor = makeActor(0, 0);
    const route: Vec[] = [
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 3, y: 0 },
    ];
    followRoute(actor, route, 10, 1); // step = 10
    expect(actor.x).toBeCloseTo(3);
    expect(route.length).toBe(0);
  });

  it('sets targetAngle to point toward the waypoint being moved to', () => {
    const actor = makeActor(0, 0);
    followRoute(actor, [{ x: 0, y: 1 }], 1, 0.1); // moving down → π/2
    expect(actor.targetAngle).toBeCloseTo(Math.PI / 2);
  });

  it('eases the facing angle toward targetAngle rather than snapping instantly', () => {
    const actor = makeActor(0, 0);
    actor.angle = 0;
    followRoute(actor, [{ x: 0, y: 1 }], 1, 0.1);
    // Should have started turning toward π/2 but not fully there yet
    expect(actor.angle).toBeGreaterThan(0);
    expect(actor.angle).toBeLessThan(Math.PI / 2 + 0.01);
  });
});
