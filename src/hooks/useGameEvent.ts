import { useEffect, useRef } from 'react';
import type { Game } from '../game/engine/Game';
import type { GameEvent } from '../game/types';

export function useGameEvent(game: Game, handler: (event: GameEvent) => void) {
  const handlerRef = useRef(handler);

  useEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  useEffect(() => game.listen((event) => handlerRef.current(event)), [game]);
}
