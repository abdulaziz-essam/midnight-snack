import { beforeEach, describe, expect, it } from 'vitest';
import { LEVELS } from '../game/data/levels';
import { useNavStore } from '../store/useNavStore';
import { useProgressStore } from '../store/useProgressStore';

describe('useProgressStore', () => {
  beforeEach(() => useProgressStore.setState({ unlocked: 0 }));

  it('starts with only the first level open', () => {
    expect(useProgressStore.getState().canOpen(0)).toBe(true);
    expect(useProgressStore.getState().canOpen(1)).toBe(false);
  });
  it('winning a level opens the next one', () => {
    useProgressStore.getState().recordWin(0);
    expect(useProgressStore.getState().canOpen(1)).toBe(true);
    expect(useProgressStore.getState().canOpen(2)).toBe(false);
  });
  it('replaying an old level never closes later ones', () => {
    useProgressStore.getState().recordWin(3);
    useProgressStore.getState().recordWin(0);
    expect(useProgressStore.getState().unlocked).toBe(4);
  });
  it('never unlocks past the last level', () => {
    useProgressStore.getState().recordWin(LEVELS.length - 1);
    useProgressStore.getState().unlockUpTo(999);
    expect(useProgressStore.getState().unlocked).toBe(LEVELS.length - 1);
  });
  it('unlockUpTo only moves forward', () => {
    useProgressStore.getState().unlockUpTo(4);
    useProgressStore.getState().unlockUpTo(2);
    expect(useProgressStore.getState().unlocked).toBe(4);
  });
});

describe('useNavStore', () => {
  beforeEach(() => useNavStore.setState({ view: 'logo', seenStories: [] }));

  it('moves between screens', () => {
    useNavStore.getState().goMenu();
    expect(useNavStore.getState().view).toBe('menu');
    useNavStore.getState().goGame();
    expect(useNavStore.getState().view).toBe('game');
  });
  it('remembers each story once', () => {
    useNavStore.getState().markStorySeen(2);
    useNavStore.getState().markStorySeen(2);
    useNavStore.getState().markStorySeen(0);
    expect(useNavStore.getState().seenStories).toEqual([2, 0]);
  });
});
