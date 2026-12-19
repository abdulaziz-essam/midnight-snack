import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { LEVELS } from '../game/data/levels';
import { isUnlocked, parseProgress, unlockedAfterWin } from '../game/rules/progress';
import { persistStorage } from './storage';

interface ProgressStore {
  /** Highest level index the player may open (level 1 is always open). */
  unlocked: number;
  canOpen: (index: number) => boolean;
  /** Called when a level is won: opens the next one, never closes any. */
  recordWin: (index: number) => void;
  /** Opens everything up to `index` (used by the `?level=N` test shortcut). */
  unlockUpTo: (index: number) => void;
}

/** What the player has unlocked. Saved automatically through zustand's persist middleware. */
export const useProgressStore = create<ProgressStore>()(
  persist(
    (set, get) => ({
      unlocked: 0,
      canOpen: (index) => isUnlocked(index, get().unlocked),
      recordWin: (index) => set((s) => ({ unlocked: unlockedAfterWin(s.unlocked, index, LEVELS.length) })),
      unlockUpTo: (index) => set((s) => ({ unlocked: Math.max(s.unlocked, Math.min(index, LEVELS.length - 1)) })),
    }),
    {
      name: 'midnight-snack:progress',
      storage: persistStorage,
      partialize: (s) => ({ unlocked: s.unlocked }),
      // Saved data can be anything: clamp it instead of trusting it.
      merge: (saved, current) => ({ ...current, unlocked: parseProgress(String((saved as { unlocked?: unknown } | undefined)?.unlocked), LEVELS.length) }),
    },
  ),
);
