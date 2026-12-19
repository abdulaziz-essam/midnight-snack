import { Animated } from 'react-native';
import { fonts } from '../../theme';
import { useEntrance } from '../paper/useSpring';

/** One letter of the title, dropping in with its own spring. */
export function TitleLetter({ ch, index, size, color }: { ch: string; index: number; size: number; color: string }) {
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
