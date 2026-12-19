import { create } from 'zustand';
import { Game } from '../game/engine/Game';
import { selectSnapshot, type GameSnapshot } from '../game/engine/selectors';
import { useProgressStore } from './useProgressStore';

interface GameStore {
  game: Game;
  snapshot: GameSnapshot;
  /** Begin the current level after the intro card. */
  start: () => void;
  /** Load a level by index and show its intro card. */
  loadLevel: (index: number) => void;
  /** Reload the current level and start immediately (retry after caught). */
  restart: () => void;
}

const game = new Game();

/**
 * Global game store — no Provider needed.
 *
 * Subscribe to only what you need so components don't re-render unnecessarily:
 *   const snapshot = useGameStore((s) => s.snapshot);   // re-renders on snapshot changes only
 *   const restart  = useGameStore((s) => s.restart);    // stable reference, never re-renders
 */
export const useGameStore = create<GameStore>((set) => {
  /** Syncs the snapshot slice whenever the Game emits any event. */
  const syncSnapshot = () => {
    const snapshot = selectSnapshot(game);
    if (snapshot.mode === 'won') useProgressStore.getState().recordWin(snapshot.levelIndex);
    set({ snapshot });
  };
  game.listen(syncSnapshot);

  return {
    game,
    snapshot: selectSnapshot(game),

    start() {
      game.start();
    },

    loadLevel(index: number) {
      if (!useProgressStore.getState().canOpen(index)) return;
      game.load(index);
    },

    restart() {
      game.load(game.levelIndex);
      game.start();
    },
  };
});

/** On web, `?level=3` opens that level directly (handy for testing). Anything else starts at level 1. */
const initialLevel = () => {
  const search = (globalThis as { location?: { search?: string } }).location?.search;
  const n = Number(new URLSearchParams(search ?? '').get('level'));
  return Number.isInteger(n) && n >= 1 && n <= game.levelCount ? n - 1 : 0;
};

// Load the first level once the store is created.
const first = initialLevel();
useProgressStore.getState().unlockUpTo(first);
game.load(first);
