import { memo } from 'react';
import { Animated, Pressable, StyleSheet, Text } from 'react-native';
import { colors, fonts } from '../../theme';
import { PaperPanel } from '../paper/PaperPanel';
import { usePress } from '../paper/useSpring';

type Props = {
  onPress: () => void;
};

export const RestartButton = memo(function RestartButton({ onPress }: Props) {
  const press = usePress();
  return (
    <Animated.View style={{ transform: [{ scale: press.value.interpolate({ inputRange: [0, 1], outputRange: [1, 0.92] }) }, { rotate: '1.5deg' }] }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Restart level"
        onPress={onPress}
        onPressIn={press.onPressIn}
        onPressOut={press.onPressOut}
      >
        <PaperPanel style={styles.button} color={colors.kraft} seed={33} inset={4} radius={4}>
          <Text style={styles.text}>Restart</Text>
        </PaperPanel>
      </Pressable>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  button: { paddingVertical: 4, paddingHorizontal: 16 },
  text: { fontFamily: fonts.title, fontSize: 22, color: colors.ink },
});
