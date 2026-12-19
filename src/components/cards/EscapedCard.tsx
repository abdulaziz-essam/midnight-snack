import { StyleSheet, View } from 'react-native';
import {
  selectIsLastLevel,
  selectResultSummary,
  type GameSnapshot,
} from '../../game/engine/selectors';
import { Card } from './Card';
import type { CardAction } from './CardButton';
import { CardText } from './CardText';
import { Star } from './Star';

type Props = {
  snapshot: GameSnapshot;
  onNext: () => void;
  onReplay: () => void;
  onPlayAgain: () => void;
};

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
});
