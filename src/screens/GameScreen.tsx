import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CardButton } from '../components/cards/CardButton';
import { GameOverlay } from '../components/cards/GameOverlay';
import { GameView } from '../components/game/GameView';
import { Header } from '../components/hud/Header';
import { useGameSounds } from '../hooks/useGameSounds';
import { useGameStore } from '../store/useGameStore';
import { useRenderStore } from '../store/useRenderStore';
import { colors } from '../theme';
import { LogoScreen } from './LogoScreen';
import { LevelsScreen } from './LevelsScreen';

type ScreenView = 'logo' | 'menu' | 'game';

/** On web, `?level=N` goes straight into the game (handy for testing); otherwise the logo, then the menu (title and levels), come first. */
const firstView = (): ScreenView => {
  const search = (globalThis as { location?: { search?: string } }).location?.search ?? '';
  return new URLSearchParams(search).has('level') ? 'game' : 'logo';
};

/**
 * Root screen. Wires the sound tick into the render store then renders
 * the layout shell. No prop drilling — all children read from their stores.
 */
export default function GameScreen() {
  const game = useGameStore((s) => s.game);
  const unlocked = useGameStore((s) => s.unlocked);
  const loadLevel = useGameStore((s) => s.loadLevel);
  const setOnTick = useRenderStore((s) => s.setOnTick);
  const tickSounds = useGameSounds(game);
  const [view, setView] = useState<ScreenView>(firstView);

  // Push the sound tick function into the render store once it's ready.
  useEffect(() => {
    setOnTick(tickSounds);
  }, [setOnTick, tickSounds]);

  if (view === 'logo') return <LogoScreen onDone={() => setView('menu')} />;
  if (view === 'menu') {
    return (
      <LevelsScreen
        unlocked={unlocked}
        onPick={(i) => {
          loadLevel(i);
          setView('game');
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
        <CardButton label="Menu" onPress={() => setView('menu')} ghost />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  stage: { flex: 1 },
  bar: { alignItems: 'center', paddingVertical: 4 },
});
