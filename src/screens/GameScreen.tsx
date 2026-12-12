import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GameProvider } from '../context/GameContext';
import { RenderProvider } from '../context/RenderContext';
import { useGame } from '../hooks/useGame';
import { useGameSounds } from '../hooks/useGameSounds';
import { useRenderer } from '../hooks/useRenderer';
import { colors } from '../theme';
import { GameOverlay } from '../components/cards/GameOverlay';
import { GameView } from '../components/game/GameView';
import { Header } from '../components/hud/Header';

/**
 * Root screen. Sets up the two context providers then delegates all layout
 * and logic to child components — nothing here reads snapshot or game directly.
 */
export default function GameScreen() {
  const gameControls = useGame();
  const renderer = useRenderer(gameControls.game);
  const onTick = useGameSounds(gameControls.game);

  return (
    <GameProvider value={gameControls}>
      <RenderProvider value={{ renderer, onTick }}>
        <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
          <Header />
          <View style={styles.stage}>
            <GameView />
            <GameOverlay />
          </View>
        </SafeAreaView>
      </RenderProvider>
    </GameProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  stage: { flex: 1 },
});
