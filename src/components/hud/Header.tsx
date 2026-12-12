import { StyleSheet, Text, View } from 'react-native';
import { useGameContext } from '../../context/GameContext';
import {
  selectCookieLabel,
  selectLevelLabel,
  selectWasSpotted,
} from '../../game/selectors';
import { colors, fonts } from '../../theme';
import { PaperPanel } from '../paper/PaperPanel';
import { RestartButton } from './RestartButton';
import { Stat } from './Stat';

/**
 * Persistent HUD bar: game title, level/cookie/spotted stats, and restart button.
 * Reads snapshot and restart callback from GameContext — no props needed.
 */
export function Header() {
  const { snapshot, restart } = useGameContext();

  return (
    <PaperPanel style={styles.header} seed={21} inset={6} radius={5}>
      <Text style={styles.title} accessibilityRole="header">Midnight Snack</Text>
      <View style={styles.stats}>
        <Stat label="Level" value={selectLevelLabel(snapshot)} />
        <Stat label="Cookies" value={selectCookieLabel(snapshot)} />
        <Stat label="Spotted" value={String(snapshot.spotted)} danger={selectWasSpotted(snapshot)} />
        <RestartButton onPress={restart} />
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
