import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GameOverlay } from '../components/cards/GameOverlay';
import { GameView } from '../components/game/GameView';
import { Header } from '../components/hud/Header';
import { useGame } from '../hooks/useGame';
import { useGameSounds } from '../hooks/useGameSounds';
import { useRenderer } from '../hooks/useRenderer';
import { colors } from '../theme';

export default function GameScreen() {
  const { game, snapshot, start, loadLevel, restart } = useGame();
  const renderer = useRenderer(game);
  const tickSounds = useGameSounds(game);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
      <Header snapshot={snapshot} onRestart={restart} />
      <View style={styles.stage}>
        <GameView game={game} renderer={renderer} onTick={tickSounds} />
        <GameOverlay snapshot={snapshot} onStart={start} onRestart={restart} onLoadLevel={loadLevel} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  stage: { flex: 1 },
});
