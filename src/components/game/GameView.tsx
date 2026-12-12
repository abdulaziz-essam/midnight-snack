import { StyleSheet, View } from 'react-native';
import { useGameContext } from '../../context/GameContext';
import { useRenderContext } from '../../context/RenderContext';
import { useGameLoop } from '../../hooks/useGameLoop';
import { useLayoutSize } from '../../hooks/useLayoutSize';
import { useTouchControls } from '../../hooks/useTouchControls';
import { colors } from '../../theme';
import { GameCanvas } from './GameCanvas';

/**
 * The interactive canvas area. Runs the game loop and handles touch input.
 * Reads game and renderer from context — no props needed.
 */
export function GameView() {
  const { game } = useGameContext();
  const { renderer, onTick } = useRenderContext();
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
