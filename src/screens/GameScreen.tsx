import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GameOverlay } from '../components/cards/GameOverlay';
import { GameView } from '../components/game/GameView';
import { Header } from '../components/hud/Header';
import { useGameSounds } from '../hooks/useGameSounds';
import { useGameStore } from '../store/useGameStore';
import { useRenderStore } from '../store/useRenderStore';
import { colors } from '../theme';

/**
 * Root screen. Wires the sound tick into the render store then renders
 * the layout shell. No prop drilling — all children read from their stores.
 */
export default function GameScreen() {
  const game = useGameStore((s) => s.game);
  const setOnTick = useRenderStore((s) => s.setOnTick);
  const tickSounds = useGameSounds(game);

  // Push the sound tick function into the render store once it's ready.
  useEffect(() => {
    setOnTick(tickSounds);
  }, [setOnTick, tickSounds]);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
      <Header />
      <View style={styles.stage}>
        <GameView />
        <GameOverlay />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  stage: { flex: 1 },
});
