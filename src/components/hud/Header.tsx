import { StyleSheet, Text, View } from 'react-native';
import {
  selectCookieLabel,
  selectLevelLabel,
  selectWasSpotted,
  type GameSnapshot,
} from '../../game/selectors';
import { colors, fonts } from '../../theme';
import { PaperPanel } from '../paper/PaperPanel';
import { RestartButton } from './RestartButton';
import { Stat } from './Stat';

type Props = {
  snapshot: GameSnapshot;
  onRestart: () => void;
};

export function Header({ snapshot, onRestart }: Props) {
  return (
    <PaperPanel style={styles.header} seed={21} inset={6} radius={5}>
      <Text style={styles.title} accessibilityRole="header">Midnight Snack</Text>
      <View style={styles.stats}>
        <Stat label="Level" value={selectLevelLabel(snapshot)} />
        <Stat label="Cookies" value={selectCookieLabel(snapshot)} />
        <Stat label="Spotted" value={String(snapshot.spotted)} danger={selectWasSpotted(snapshot)} />
        <RestartButton onPress={onRestart} />
      </View>
    </PaperPanel>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 22,
    paddingVertical: 12,
    marginHorizontal: 6,
  },
  title: {
    fontFamily: fonts.title,
    fontSize: 36,
    color: colors.red,
    transform: [{ rotate: '-1.5deg' }],
  },
  stats: { flexDirection: 'row', alignItems: 'center', gap: 16 },
});
