import { StyleSheet, View } from 'react-native';
import { colors } from '../../theme';
import { TitleLetter } from './TitleLetter';

/** The game title: every letter drops onto the page with its own little spring. */
export function TitleLetters({ size = 64, color = colors.red }: { size?: number; color?: string }) {
  const lines = ['Midnight', 'Snack'];
  let n = 0;
  return (
    <View accessible accessibilityRole="header" accessibilityLabel="Midnight Snack" style={styles.title}>
      {lines.map((line) => (
        <View key={line} style={styles.line}>
          {[...line].map((ch) => (
            <TitleLetter key={n} ch={ch} index={n++} size={size} color={color} />
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  title: { alignItems: 'center' },
  line: { flexDirection: 'row' },
});
