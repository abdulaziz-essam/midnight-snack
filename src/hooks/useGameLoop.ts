import type { SkPicture } from '@shopify/react-native-skia';
import { useEffect, useRef, useState } from 'react';
import { MAX_FRAME_DT } from '../constants/game';
import type { Game } from '../game/engine/Game';
import type { Renderer } from '../render/Renderer';
import type { Size } from './useLayoutSize';

export function useGameLoop(game: Game, renderer: Renderer, size: Size, onTick?: (dt: number) => void) {
  const [picture, setPicture] = useState<SkPicture | null>(null);
  const tickRef = useRef(onTick);

  useEffect(() => {
    tickRef.current = onTick;
  }, [onTick]);

  useEffect(() => {
    if (!size.width || !size.height) return undefined;
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, MAX_FRAME_DT);
      last = now;
      renderer.resize(size.width, size.height, game);
      game.tick(dt);
      game.stepParticles(dt);
      tickRef.current?.(dt);
      setPicture(renderer.draw(game, dt));
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [game, renderer, size]);

  return picture;
}
