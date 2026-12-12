import type { GameSnapshot } from '../../game/selectors';
import { CaughtCard } from './CaughtCard';
import { EscapedCard } from './EscapedCard';
import { IntroCard } from './IntroCard';

type Props = {
  snapshot: GameSnapshot;
  onStart: () => void;
  onRestart: () => void;
  onLoadLevel: (index: number) => void;
};

export function GameOverlay({ snapshot, onStart, onRestart, onLoadLevel }: Props) {
  switch (snapshot.mode) {
    case 'intro':
      return <IntroCard snapshot={snapshot} onStart={onStart} />;
    case 'lost':
      return <CaughtCard onRetry={onRestart} />;
    case 'won':
      return (
        <EscapedCard
          snapshot={snapshot}
          onNext={() => onLoadLevel(snapshot.levelIndex + 1)}
          onReplay={() => onLoadLevel(snapshot.levelIndex)}
          onPlayAgain={() => onLoadLevel(0)}
        />
      );
    default:
      return null;
  }
}
