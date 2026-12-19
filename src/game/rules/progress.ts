/** Level progress: `unlocked` is the highest level index the player may open (level 0 is always open). */

export const unlockedAfterWin = (unlocked: number, wonIndex: number, levelCount: number): number =>
  Math.min(levelCount - 1, Math.max(unlocked, wonIndex + 1));

export const isUnlocked = (index: number, unlocked: number): boolean => index >= 0 && index <= unlocked;

export type LevelStatus = 'done' | 'open' | 'locked';

export const levelStatus = (index: number, unlocked: number): LevelStatus =>
  index < unlocked ? 'done' : index === unlocked ? 'open' : 'locked';

/** Turns a saved value into a valid level index, tolerating anything stored there. */
export const parseProgress = (raw: string | null | undefined, levelCount: number): number => {
  const n = Number(raw);
  return Number.isInteger(n) && n >= 0 ? Math.min(n, levelCount - 1) : 0;
};
