import { useCallback, useState } from 'react';
import type { Game } from '../game/Game';
import type { GameEvent } from '../game/types';
import { Renderer } from '../render/Renderer';
import { useGameEvent } from './useGameEvent';

export function useRenderer(game: Game) {
  const [renderer] = useState(() => new Renderer());

  const onEvent = useCallback((event: GameEvent) => {
    if (event === 'spotted') renderer.onSpotted();
    if (event === 'lost') renderer.onCaught();
  }, [renderer]);

  useGameEvent(game, onEvent);

  return renderer;
}
