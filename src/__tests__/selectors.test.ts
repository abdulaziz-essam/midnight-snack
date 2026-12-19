import { describe, expect, it } from 'vitest';
import { STARS } from '../constants/game';
import {
  selectCookieLabel,
  selectIsFirstLevel,
  selectIsLastLevel,
  selectLevelBriefing,
  selectLevelLabel,
  selectResultSummary,
  selectStarsText,
  selectWasSpotted,
  type GameSnapshot,
} from '../game/engine/selectors';

function snapshot(overrides: Partial<GameSnapshot> = {}): GameSnapshot {
  return {
    levelIndex: 0,
    levelCount: 7,
    levelName: 'The Pantry',
    cookiesGot: 0,
    cookiesTotal: 4,
    spotted: 0,
    guardCount: 3,
    hasBoss: false,
    mode: 'intro',
    playTime: 0,
    stars: STARS.max,
    ...overrides,
  };
}

describe('selectLevelLabel', () => {
  it('formats the level index as 1-based out of total, e.g. "1/7"', () => {
    expect(selectLevelLabel(snapshot({ levelIndex: 0, levelCount: 7 }))).toBe('1/7');
  });

  it('shows the last level correctly, e.g. "7/7"', () => {
    expect(selectLevelLabel(snapshot({ levelIndex: 6, levelCount: 7 }))).toBe('7/7');
  });
});

describe('selectCookieLabel', () => {
  it('shows "0/4" at the start of a level before any cookies are collected', () => {
    expect(selectCookieLabel(snapshot({ cookiesGot: 0, cookiesTotal: 4 }))).toBe('0/4');
  });

  it('shows "2/4" after half the cookies have been collected', () => {
    expect(selectCookieLabel(snapshot({ cookiesGot: 2, cookiesTotal: 4 }))).toBe('2/4');
  });
});

describe('selectWasSpotted', () => {
  it('returns false when the player has never been seen by a guard', () => {
    expect(selectWasSpotted(snapshot({ spotted: 0 }))).toBe(false);
  });

  it('returns true the first time the player is spotted', () => {
    expect(selectWasSpotted(snapshot({ spotted: 1 }))).toBe(true);
  });
});

describe('selectIsFirstLevel', () => {
  it('returns true on level 1 (index 0)', () => {
    expect(selectIsFirstLevel(snapshot({ levelIndex: 0 }))).toBe(true);
  });

  it('returns false on any level after the first', () => {
    expect(selectIsFirstLevel(snapshot({ levelIndex: 1 }))).toBe(false);
  });
});

describe('selectIsLastLevel', () => {
  it('returns true when on the final level of the game', () => {
    expect(selectIsLastLevel(snapshot({ levelIndex: 6, levelCount: 7 }))).toBe(true);
  });

  it('returns false when there are still levels remaining after the current one', () => {
    expect(selectIsLastLevel(snapshot({ levelIndex: 0, levelCount: 7 }))).toBe(false);
  });
});

describe('selectStarsText', () => {
  it('shows "★★★" when the player earns the full 3 stars', () => {
    expect(selectStarsText(snapshot({ stars: 3 }))).toBe('★★★');
  });

  it('shows "★★☆" for 2 stars and "★☆☆" for 1 star', () => {
    expect(selectStarsText(snapshot({ stars: 2 }))).toBe('★★☆');
    expect(selectStarsText(snapshot({ stars: 1 }))).toBe('★☆☆');
  });

  it('shows "☆☆☆" when no stars are awarded', () => {
    expect(selectStarsText(snapshot({ stars: 0 }))).toBe('☆☆☆');
  });
});

describe('selectResultSummary', () => {
  it('formats the play time to one decimal place', () => {
    expect(selectResultSummary(snapshot({ playTime: 42.567 }))).toContain('42.6');
  });

  it('uses the singular "time" when the player was spotted exactly once', () => {
    const result = selectResultSummary(snapshot({ spotted: 1 }));
    expect(result).toContain('1 time');
    expect(result).not.toContain('times');
  });

  it('uses the plural "times" when the player was spotted more than once', () => {
    expect(selectResultSummary(snapshot({ spotted: 2 }))).toContain('2 times');
  });

  it('shows "0 times" when the player was never spotted', () => {
    expect(selectResultSummary(snapshot({ spotted: 0 }))).toContain('0 times');
  });
});

describe('selectLevelBriefing', () => {
  it('mentions the cookie count and vacuum count on a standard guard level', () => {
    const briefing = selectLevelBriefing(snapshot({ cookiesTotal: 4, guardCount: 3, hasBoss: false }));
    expect(briefing).toContain('4 cookies');
    expect(briefing).toContain('3 vacuums');
  });

  it('replaces the vacuum description with plug-pulling instructions on boss levels', () => {
    const briefing = selectLevelBriefing(snapshot({ hasBoss: true, cookiesTotal: 3 }));
    expect(briefing).toContain('pull the plug');
    expect(briefing).not.toContain('vacuums');
  });
});
