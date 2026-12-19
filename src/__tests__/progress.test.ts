import { describe, expect, it } from 'vitest';
import { isUnlocked, levelStatus, parseProgress, unlockedAfterWin } from '../game/rules/progress';

describe('unlockedAfterWin', () => {
  it('opens the next level after winning the newest one', () => {
    expect(unlockedAfterWin(0, 0, 7)).toBe(1);
    expect(unlockedAfterWin(3, 3, 7)).toBe(4);
  });
  it('never goes backwards when replaying an older level', () => {
    expect(unlockedAfterWin(4, 1, 7)).toBe(4);
  });
  it('stops at the last level', () => {
    expect(unlockedAfterWin(6, 6, 7)).toBe(6);
  });
});

describe('isUnlocked', () => {
  it('level one is always open', () => expect(isUnlocked(0, 0)).toBe(true));
  it('cannot open a level past the unlocked one', () => {
    expect(isUnlocked(2, 1)).toBe(false);
    expect(isUnlocked(1, 1)).toBe(true);
  });
  it('rejects negative indexes', () => expect(isUnlocked(-1, 3)).toBe(false));
});

describe('levelStatus', () => {
  it('marks earlier levels done, the frontier open, the rest locked', () => {
    expect([0, 1, 2, 3].map((i) => levelStatus(i, 2))).toEqual(['done', 'done', 'open', 'locked']);
  });
});

describe('parseProgress', () => {
  it('reads a saved number', () => expect(parseProgress('3', 7)).toBe(3));
  it('falls back to 0 for junk or missing values', () => {
    expect(parseProgress(null, 7)).toBe(0);
    expect(parseProgress('abc', 7)).toBe(0);
    expect(parseProgress('-2', 7)).toBe(0);
    expect(parseProgress('1.5', 7)).toBe(0);
  });
  it('clamps to the last level', () => expect(parseProgress('99', 7)).toBe(6));
});
