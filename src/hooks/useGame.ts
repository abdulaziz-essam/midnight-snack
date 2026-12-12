import { useCallback, useEffect, useState } from 'react';
import { Game } from '../game/Game';
import { selectSnapshot, type GameSnapshot } from '../game/selectors';
import { useGameEvent } from './useGameEvent';

export interface GameControls {
  game: Game;
  snapshot: GameSnapshot;
  start: () => void;
  loadLevel: (index: number) => void;
  restart: () => void;
}

export function useGame(initialLevel = 0): GameControls {
  const [game] = useState(() => new Game());
  const [snapshot, setSnapshot] = useState<GameSnapshot>(() => selectSnapshot(game));

  useGameEvent(game, () => setSnapshot(selectSnapshot(game)));

  useEffect(() => {
    game.load(initialLevel);
  }, [game, initialLevel]);

  const start = useCallback(() => game.start(), [game]);

  const loadLevel = useCallback((index: number) => game.load(index), [game]);

  const restart = useCallback(() => {
    game.load(game.levelIndex);
    game.start();
  }, [game]);

  return { game, snapshot, start, loadLevel, restart };
}
