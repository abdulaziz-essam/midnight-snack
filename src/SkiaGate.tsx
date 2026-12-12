import { GameErrorBoundary } from './components/game/GameErrorBoundary';
import GameScreen from './screens/GameScreen';

export function SkiaGate() {
  return (
    <GameErrorBoundary>
      <GameScreen />
    </GameErrorBoundary>
  );
}
