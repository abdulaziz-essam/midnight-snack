import { createContext, useContext, type ReactNode } from 'react';
import type { GameControls } from '../hooks/useGame';

/**
 * Provides game state and control callbacks to any component in the tree.
 * Wrap the screen with <GameProvider> once; read with useGameContext() anywhere.
 */
const GameContext = createContext<GameControls | null>(null);

type Props = {
  value: GameControls;
  children: ReactNode;
};

export function GameProvider({ value, children }: Props) {
  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

/** Returns the nearest GameContext value. Throws if used outside a <GameProvider>. */
export function useGameContext(): GameControls {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGameContext must be used inside <GameProvider>');
  return ctx;
}
