import { Canvas, Picture } from '@shopify/react-native-skia';
import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useEntrance } from '../components/paper/useSpring';
import { splashPieces, type Piece } from '../story/scenes';
import { colors, fonts } from '../theme';

type Props = {
  onDone: () => void;
};

const SHOW_MS = 6200;
const native = Platform.OS !== 'web';

function Sprite({ piece, style }: { piece: Piece; style?: object }) {
  return (
    <Animated.View style={[{ position: 'absolute', width: piece.w, height: piece.h }, style]}>
      <Canvas style={{ width: piece.w, height: piece.h }}>
        <Picture picture={piece.picture} />
      </Canvas>
    </Animated.View>
  );
}

const useValue = () => useState(() => new Animated.Value(0))[0];

/**
 * Opening screen: the little robot walks across the desk towards a cookie while a vacuum creeps up
 * behind it, then the title drops in. Tap to skip; it moves on to the menu by itself.
 */
export function LogoScreen({ onDone }: Props) {
  const { width } = useWindowDimensions();
  const { robot, cookie, vacuum } = splashPieces();
  const walk = useValue();
  const step = useValue();
  const hop = useValue();
  const title = useEntrance(3600, 5, 40);

  const startX = -60;
  const endX = Math.max(width * 0.62, 200);
  const cookieX = endX + 70;

  useEffect(() => {
    const walking = Animated.timing(walk, { toValue: 1, duration: 3800, easing: Easing.inOut(Easing.quad), useNativeDriver: native });
    const bob = Animated.loop(
      Animated.sequence([
        Animated.timing(step, { toValue: 1, duration: 210, easing: Easing.out(Easing.quad), useNativeDriver: native }),
        Animated.timing(step, { toValue: 0, duration: 210, easing: Easing.in(Easing.quad), useNativeDriver: native }),
      ]),
    );
    const jump = Animated.loop(
      Animated.sequence([
        Animated.timing(hop, { toValue: 1, duration: 380, easing: Easing.out(Easing.quad), useNativeDriver: native }),
        Animated.timing(hop, { toValue: 0, duration: 380, easing: Easing.in(Easing.quad), useNativeDriver: native }),
      ]),
    );
    walking.start(() => bob.stop());
    bob.start();
    const t = setTimeout(() => jump.start(), 3900);
    const done = setTimeout(onDone, SHOW_MS);
    return () => {
      walking.stop();
      bob.stop();
      jump.stop();
      clearTimeout(t);
      clearTimeout(done);
    };
  }, [walk, step, hop, onDone]);

  return (
    <Pressable style={styles.safe} onPress={onDone} accessibilityLabel="Midnight Snack. Tap to continue.">
      <Animated.View
        style={[
          styles.title,
          {
            opacity: title,
            transform: [
              { translateY: title.interpolate({ inputRange: [0, 1], outputRange: [-24, 0] }) },
              { scale: title.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) },
            ],
          },
        ]}
      >
        <Text style={styles.name}>Midnight Snack</Text>
      </Animated.View>

      <View style={styles.desk} />

      <Sprite
        piece={cookie}
        style={{
          left: cookieX,
          top: '50%',
          marginTop: 40 - cookie.h,
          transform: [{ translateY: hop.interpolate({ inputRange: [0, 1], outputRange: [0, -14] }) }, { rotate: hop.interpolate({ inputRange: [0, 1], outputRange: ['-8deg', '8deg'] }) }],
        }}
      />
      <Sprite
        piece={vacuum}
        style={{
          top: '50%',
          marginTop: 40 - vacuum.h,
          transform: [
            { translateX: walk.interpolate({ inputRange: [0, 0.35, 1], outputRange: [startX - 220, startX - 220, endX - 190] }) },
            { scaleX: -1 },
          ],
        }}
      />
      <Sprite
        piece={robot}
        style={{
          top: '50%',
          marginTop: 40 - robot.h,
          transform: [
            { translateX: walk.interpolate({ inputRange: [0, 1], outputRange: [startX, endX] }) },
            { translateY: step.interpolate({ inputRange: [0, 1], outputRange: [0, -7] }) },
            { rotate: step.interpolate({ inputRange: [0, 1], outputRange: ['-4deg', '4deg'] }) },
          ],
        }}
      />
      <Text style={styles.hint}>tap to continue</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
  title: { position: 'absolute', top: '16%', left: 0, right: 0, alignItems: 'center' },
  name: { fontFamily: fonts.title, fontSize: 56, color: colors.cream, textAlign: 'center' },
  desk: { position: 'absolute', left: 0, right: 0, top: '50%', marginTop: 40, height: 6, backgroundColor: 'rgba(244,234,211,0.25)' },
  hint: { position: 'absolute', bottom: 24, width: '100%', textAlign: 'center', fontFamily: fonts.body, fontSize: 20, color: colors.cream, opacity: 0.55 },
});
