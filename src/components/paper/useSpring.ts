import { useEffect, useState } from 'react';
import { Animated, Platform } from 'react-native';

/** A value that springs gently from 0 to 1 on mount (after an optional delay). */
export function useEntrance(delay = 0, friction = 7, tension = 38) {
  const [value] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const anim = Animated.sequence([
      Animated.delay(delay),
      Animated.spring(value, { toValue: 1, friction, tension, useNativeDriver: Platform.OS !== 'web' }),
    ]);
    anim.start();
    return () => anim.stop();
  }, [value, delay, friction, tension]);
  return value;
}

/** Press feedback: springs down while pressed, back with a soft overshoot. */
export function usePress() {
  const [value] = useState(() => new Animated.Value(0));
  const to = (toValue: number) =>
    Animated.spring(value, { toValue, friction: 5, tension: 120, useNativeDriver: Platform.OS !== 'web' }).start();
  return { value, onPressIn: () => to(1), onPressOut: () => to(0) };
}
