import { useGameContext } from '../../context/GameContext';
import { CaughtCard } from './CaughtCard';
import { EscapedCard } from './EscapedCard';
import { IntroCard } from './IntroCard';

/**
 * Renders the appropriate full-screen card based on the current game mode.
 * Returns null during active play so the canvas shows through.
 */
export function GameOverlay() {
  const { snapshot, start, restart, loadLevel } = useGameContext();

  switch (snapshot.mode) {
    case 'intro':
      return <IntroCard snapshot={snapshot} onStart={start} />;
    case 'lost':
      return <CaughtCard onRetry={restart} />;
    case 'won':
      return (
        <EscapedCard
          snapshot={snapshot}
          onNext={() => loadLevel(snapshot.levelIndex + 1)}
          onReplay={() => loadLevel(snapshot.levelIndex)}
          onPlayAgain={() => loadLevel(0)}
        />
      );
    default:
      return null;
  }
}
