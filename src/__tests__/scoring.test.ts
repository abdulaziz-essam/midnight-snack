import { describe, expect, it } from 'vitest';
import { STARS } from '../constants/game';
import { starsForSpotted } from '../game/rules/scoring';

describe('starsForSpotted', () => {
  it('awards the maximum 3 stars when the player was never spotted', () => {
    expect(starsForSpotted(0)).toBe(STARS.max);
  });

  it('awards 2 stars when spotted once — within the acceptable limit', () => {
    expect(starsForSpotted(1)).toBe(STARS.max - 1);
  });

  it('awards 2 stars when spotted exactly at the good-spotted limit', () => {
    expect(starsForSpotted(STARS.goodSpottedLimit)).toBe(STARS.max - 1);
  });

  it('drops to 1 star when spotted more than the good-spotted limit', () => {
    expect(starsForSpotted(STARS.goodSpottedLimit + 1)).toBe(1);
  });

  it('still awards 1 star even after being spotted many times', () => {
    expect(starsForSpotted(999)).toBe(1);
  });
});
