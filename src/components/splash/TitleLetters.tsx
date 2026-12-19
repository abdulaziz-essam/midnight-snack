import { Animated, StyleSheet, View } from 'react-native';
import { colors, fonts } from '../../theme';
import { useEntrance } from '../paper/useSpring';

function Letter({ ch, index, size, color }: { ch: string; index: number; size: number; color: string }) {
  const p = useEntrance(250 + index * 70, 5, 45);
  return (
    <Animated.Text
      style={{
        fontFamily: fonts.title,
        fontSize: size,
        lineHeight: size * 1.05,
        color,
        opacity: p.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1], extrapolate: 'clamp' }),
        transform: [
          { translateY: p.interpolate({ inputRange: [0, 1], outputRange: [-40, 0] }) },
          { rotate: p.interpolate({ inputRange: [0, 1], outputRange: [index % 2 ? '14deg' : '-14deg', index % 2 ? '1.5deg' : '-1.5deg'] }) },
          { scale: p.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) },
        ],
      }}
    >
      {ch}
    </Animated.Text>
  );
}

/** The game title: every letter drops onto the page with its own little spring. */
export function TitleLetters({ size = 64, color = colors.red }: { size?: number; color?: string }) {
  const lines = ['Midnight', 'Snack'];
  let n = 0;
  return (
    <View accessible accessibilityRole="header" accessibilityLabel="Midnight Snack" style={styles.title}>
      {lines.map((line) => (
        <View key={line} style={styles.line}>
          {[...line].map((ch) => (
            <Letter key={n} ch={ch} index={n++} size={size} color={color} />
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
