import { createContext, useContext, type ReactNode } from 'react';
import type { Renderer } from '../render/Renderer';

interface RenderContextValue {
  renderer: Renderer;
  /** Called each frame with delta-time; drives sounds and any per-tick side effects. */
  onTick: (dt: number) => void;
}

/**
 * Provides the Renderer instance and per-frame tick callback.
 * Kept separate from GameContext because these are rendering concerns
 * that only GameView needs — HUD and overlay components never touch them.
 */
const RenderContext = createContext<RenderContextValue | null>(null);

type Props = {
  value: RenderContextValue;
  children: ReactNode;
};

export function RenderProvider({ value, children }: Props) {
  return <RenderContext.Provider value={value}>{children}</RenderContext.Provider>;
}

/** Returns the nearest RenderContext value. Throws if used outside a <RenderProvider>. */
export function useRenderContext(): RenderContextValue {
  const ctx = useContext(RenderContext);
  if (!ctx) throw new Error('useRenderContext must be used inside <RenderProvider>');
  return ctx;
}
