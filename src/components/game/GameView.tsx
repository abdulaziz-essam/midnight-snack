import { StyleSheet, View } from 'react-native';
import { useGameLoop } from '../../hooks/useGameLoop';
import { useLayoutSize } from '../../hooks/useLayoutSize';
import { useTouchControls } from '../../hooks/useTouchControls';
import { useGameStore } from '../../store/useGameStore';
import { useRenderStore } from '../../store/useRenderStore';
import { colors } from '../../theme';
import { GameCanvas } from './GameCanvas';

/**
 * The interactive canvas area. Runs the game loop and handles touch input.
 * Subscribes only to the slices it needs — game, renderer, and onTick.
 */
export function GameView() {
  const game = useGameStore((s) => s.game);
  const renderer = useRenderStore((s) => s.renderer);
  const onTick = useRenderStore((s) => s.onTick);
  const { size, onLayout } = useLayoutSize();
  const picture = useGameLoop(game, renderer, size, onTick);
  const touchHandlers = useTouchControls(game, renderer);

  return (
    <View style={styles.stage} onLayout={onLayout} {...touchHandlers}>
      <GameCanvas picture={picture} />
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { flex: 1, backgroundColor: colors.bg },
});
