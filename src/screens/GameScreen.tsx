import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CardButton } from '../components/cards/CardButton';
import { GameOverlay } from '../components/cards/GameOverlay';
import { GameView } from '../components/game/GameView';
import { Header } from '../components/hud/Header';
import { useGameSounds } from '../hooks/useGameSounds';
import { useGameStore } from '../store/useGameStore';
import { useNavStore } from '../store/useNavStore';
import { useProgressStore } from '../store/useProgressStore';
import { useRenderStore } from '../store/useRenderStore';
import { colors } from '../theme';
import { LogoScreen } from './LogoScreen';
import { LevelsScreen } from './LevelsScreen';

/**
 * Root screen. Wires the sound tick into the render store then renders
 * the layout shell. No prop drilling — all children read from their stores.
 */
export default function GameScreen() {
  const game = useGameStore((s) => s.game);
  const unlocked = useProgressStore((s) => s.unlocked);
  const view = useNavStore((s) => s.view);
  const goMenu = useNavStore((s) => s.goMenu);
  const goGame = useNavStore((s) => s.goGame);
  const loadLevel = useGameStore((s) => s.loadLevel);
  const setOnTick = useRenderStore((s) => s.setOnTick);
  const tickSounds = useGameSounds(game);

  // Push the sound tick function into the render store once it's ready.
  useEffect(() => {
    setOnTick(tickSounds);
  }, [setOnTick, tickSounds]);

  if (view === 'logo') return <LogoScreen onDone={() => goMenu()} />;
  if (view === 'menu') {
    return (
      <LevelsScreen
        unlocked={unlocked}
        onPick={(i) => {
          loadLevel(i);
          goGame();
        }}
      />
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
      <Header />
      <View style={styles.stage}>
        <GameView />
        <GameOverlay />
      </View>
      <View style={styles.bar}>
        <CardButton label="Menu" onPress={() => goMenu()} ghost />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  stage: { flex: 1 },
  bar: { alignItems: 'center', paddingVertical: 4 },
});
