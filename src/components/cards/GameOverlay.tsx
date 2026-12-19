import { useGameStore } from '../../store/useGameStore';
import { useNavStore } from '../../store/useNavStore';
import { CaughtCard } from './CaughtCard';
import { EscapedCard } from './EscapedCard';
import { storyFor } from '../../story/pages';
import { StoryCard } from '../../story/StoryCard';
import { IntroCard } from './IntroCard';

/**
 * Renders the appropriate full-screen card based on the current game mode.
 * Returns null during active play so the canvas shows through.
 * Subscribes to snapshot, start, restart, and loadLevel individually
 * so unrelated store changes don't trigger a re-render.
 */
export function GameOverlay() {
  const snapshot = useGameStore((s) => s.snapshot);
  const start = useGameStore((s) => s.start);
  const restart = useGameStore((s) => s.restart);
  const loadLevel = useGameStore((s) => s.loadLevel);
  const seen = useNavStore((s) => s.seenStories);
  const markStorySeen = useNavStore((s) => s.markStorySeen);

  switch (snapshot.mode) {
    case 'intro': {
      const pages = storyFor(snapshot.levelIndex, snapshot.levelCount);
      if (pages && !seen.includes(snapshot.levelIndex)) {
        return <StoryCard pages={pages} onDone={() => markStorySeen(snapshot.levelIndex)} />;
      }
      return <IntroCard snapshot={snapshot} onStart={start} />;
    }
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
