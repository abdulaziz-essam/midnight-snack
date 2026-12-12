import { StyleSheet, View } from 'react-native';
import type { Game } from '../../game/Game';
import { useGameLoop } from '../../hooks/useGameLoop';
import { useLayoutSize } from '../../hooks/useLayoutSize';
import { useTouchControls } from '../../hooks/useTouchControls';
import type { Renderer } from '../../render/Renderer';
import { colors } from '../../theme';
import { GameCanvas } from './GameCanvas';

type Props = {
  game: Game;
  renderer: Renderer;
  onTick?: (dt: number) => void;
};

export function GameView({ game, renderer, onTick }: Props) {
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
