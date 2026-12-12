import { memo } from 'react';
import { Animated, Pressable, StyleSheet, Text } from 'react-native';
import { colors, fonts } from '../../theme';
import { PaperPanel } from '../paper/PaperPanel';
import { useEntrance, usePress } from '../paper/useSpring';

export type CardAction = {
  label: string;
  onPress: () => void;
  ghost?: boolean;
};

type Props = CardAction & { index?: number };

export const CardButton = memo(function CardButton({ label, onPress, ghost = false, index = 0 }: Props) {
  const press = usePress();
  const enter = useEntrance(350 + index * 120, 6, 60);
  const scale = Animated.multiply(
    enter.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }),
    press.value.interpolate({ inputRange: [0, 1], outputRange: [1, 0.94] }),
  );
  return (
    <Animated.View style={{ opacity: enter.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1], extrapolate: 'clamp' }), transform: [{ scale }, { rotate: index % 2 ? '1deg' : '-1.2deg' }] }}>
      <Pressable onPress={onPress} onPressIn={press.onPressIn} onPressOut={press.onPressOut} accessibilityRole="button">
        <PaperPanel style={styles.button} color={ghost ? colors.kraft : colors.redPaper} seed={index + 12} inset={5} radius={5}>
          <Text style={[styles.text, ghost && styles.ghostText]}>{label}</Text>
        </PaperPanel>
      </Pressable>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  button: { paddingVertical: 8, paddingHorizontal: 26, minWidth: 130, alignItems: 'center' },
  text: { fontFamily: fonts.title, fontSize: 26, color: colors.cream },
  ghostText: { color: colors.ink },
});
