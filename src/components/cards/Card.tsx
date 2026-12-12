import type { ReactNode } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../../theme';
import { PaperPanel } from '../paper/PaperPanel';
import { useEntrance } from '../paper/useSpring';
import { CardButton, type CardAction } from './CardButton';

type Props = {
  title: string;
  children?: ReactNode;
  actions: CardAction[];
};

/** A diary page that turns up from the desk with a soft spring, like the page turn in the story. */
export function Card({ title, children, actions }: Props) {
  const p = useEntrance(0, 8, 30);
  const fade = p.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 1, 1], extrapolate: 'clamp' });

  return (
    <Animated.View style={[styles.backdrop, { opacity: fade }]}>
      <Animated.View
        style={{
          width: '100%',
          maxWidth: 380,
          transformOrigin: 'bottom',
          transform: [
            { perspective: 900 },
            { translateY: p.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) },
            { rotateX: p.interpolate({ inputRange: [0, 1], outputRange: ['-38deg', '0deg'] }) },
            { rotate: p.interpolate({ inputRange: [0, 1], outputRange: ['-4deg', '-0.8deg'] }) },
            { scale: p.interpolate({ inputRange: [0, 1], outputRange: [0.86, 1] }) },
          ],
        }}
      >
        <PaperPanel style={styles.card} seed={4} accessibilityViewIsModal inset={9}>
          <Text style={styles.title} accessibilityRole="header">{title}</Text>
          {children}
          <View style={styles.actions}>
            {actions.map((action, i) => (
              <CardButton key={action.label} {...action} index={i} />
            ))}
          </View>
        </PaperPanel>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(30,18,8,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    paddingVertical: 30,
    paddingHorizontal: 32,
    gap: 10,
    alignItems: 'center',
  },
  title: {
    fontFamily: fonts.title,
    fontSize: 46,
    lineHeight: 50,
    color: colors.red,
    textAlign: 'center',
  },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center', marginTop: 8 },
});
