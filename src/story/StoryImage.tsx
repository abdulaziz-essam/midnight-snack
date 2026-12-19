import { Canvas, Picture } from '@shopify/react-native-skia';
import { useEffect, useMemo, useState } from 'react';
import { Animated, Platform } from 'react-native';
import { useEntrance } from '../components/paper/useSpring';
import type { StoryPage } from './pages';
import { SCENE_H, SCENE_W, scenePicture } from './scenes';

/** A cut-out picture that pops onto the page and then floats gently. */
export function StoryImage({ scene }: { scene: StoryPage['scene'] }) {
  const pop = useEntrance(0, 6, 40);
  const [sway] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(sway, { toValue: 1, duration: 2600, useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(sway, { toValue: 0, duration: 2600, useNativeDriver: Platform.OS !== 'web' }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [sway]);
  const picture = useMemo(() => scenePicture(scene), [scene]);
  return (
    <Animated.View
      style={{
        width: SCENE_W,
        height: SCENE_H,
        opacity: pop.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1], extrapolate: 'clamp' }),
        transform: [
          { scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) },
          { rotate: pop.interpolate({ inputRange: [0, 1], outputRange: ['-8deg', '0deg'] }) },
          { translateY: sway.interpolate({ inputRange: [0, 1], outputRange: [0, -4] }) },
          { rotate: sway.interpolate({ inputRange: [0, 1], outputRange: ['-0.6deg', '0.6deg'] }) },
        ],
      }}
    >
      <Canvas style={{ width: SCENE_W, height: SCENE_H }}>
        <Picture picture={picture} />
      </Canvas>
    </Animated.View>
  );
}
