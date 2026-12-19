import { Animated, StyleSheet, View } from 'react-native';
import {
  selectIsLastLevel,
  selectResultSummary,
  type GameSnapshot,
} from '../../game/engine/selectors';
import { colors } from '../../theme';
import { useEntrance } from '../paper/useSpring';
import { Card } from './Card';
import type { CardAction } from './CardButton';
import { CardText } from './CardText';

type Props = {
  snapshot: GameSnapshot;
  onNext: () => void;
  onReplay: () => void;
  onPlayAgain: () => void;
};

function Star({ filled, index }: { filled: boolean; index: number }) {
  const p = useEntrance(450 + index * 220, 4, 50);
  return (
    <Animated.Text
      style={[
        styles.star,
        { opacity: filled ? 1 : 0.5, transform: [{ scale: p.interpolate({ inputRange: [0, 1], outputRange: [0, 1] }) }, { rotate: p.interpolate({ inputRange: [0, 1], outputRange: ['-40deg', '0deg'] }) }] },
      ]}
    >
      {filled ? '★' : '☆'}
    </Animated.Text>
  );
}

export function EscapedCard({ snapshot, onNext, onReplay, onPlayAgain }: Props) {
  const primary: CardAction = selectIsLastLevel(snapshot)
    ? { label: 'Play again', onPress: onPlayAgain }
    : { label: 'Next level', onPress: onNext };

  return (
    <Card title="You escaped" actions={[primary, { label: 'Replay', onPress: onReplay, ghost: true }]}>
      <View style={styles.stars} accessible accessibilityLabel={`${snapshot.stars} of 3 stars`}>
        {[0, 1, 2].map((i) => (
          <Star key={i} index={i} filled={i < snapshot.stars} />
        ))}
      </View>
      <CardText>{selectResultSummary(snapshot)}</CardText>
    </Card>
  );
}

const styles = StyleSheet.create({
  stars: { flexDirection: 'row', gap: 8 },
  star: { fontSize: 44, color: colors.red },
});
