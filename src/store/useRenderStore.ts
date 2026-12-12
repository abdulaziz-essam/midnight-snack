import { create } from 'zustand';
import { Renderer } from '../render/Renderer';

interface RenderStore {
  renderer: Renderer;
  /**
   * Per-frame tick callback. Set once by GameScreen after useGameSounds
   * returns its tick function. GameView reads it to pass into the game loop.
   */
  onTick: (dt: number) => void;
  setOnTick: (fn: (dt: number) => void) => void;
}

/**
 * Holds the Renderer instance and the per-frame sound tick callback.
 * Kept separate from useGameStore because these are rendering concerns —
 * HUD and overlay components never need them.
 */
export const useRenderStore = create<RenderStore>((set) => ({
  renderer: new Renderer(),
  onTick: () => undefined,
  setOnTick: (fn) => set({ onTick: fn }),
}));
