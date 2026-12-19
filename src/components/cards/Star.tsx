import { Animated, StyleSheet } from 'react-native';
import { colors } from '../../theme';
import { useEntrance } from '../paper/useSpring';

/** One result star that spins in a little after the card appears. */
export function Star({ filled, index }: { filled: boolean; index: number }) {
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

const styles = StyleSheet.create({
  star: { fontSize: 44, color: colors.red },
});
