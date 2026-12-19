import { Canvas, Picture } from '@shopify/react-native-skia';
import { useEffect, useMemo, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Card } from '../components/cards/Card';
import { useEntrance } from '../components/paper/useSpring';
import { colors, fonts } from '../theme';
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

const CHAR_MS = 42;

/** Handwriting that writes itself letter by letter. Tap to finish the line. */
export function WritingText({ text }: { text: string }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (count >= text.length) return undefined;
    const id = setTimeout(() => setCount((n) => n + 1), CHAR_MS);
    return () => clearTimeout(id);
  }, [count, text]);
  return (
    <Pressable onPress={() => setCount(text.length)} accessibilityLabel={text}>
      <Text style={styles.text}>
        {text.slice(0, count)}
        <Text style={styles.hidden}>{text.slice(count)}</Text>
      </Text>
    </Pressable>
  );
}

type Props = {
  pages: StoryPage[];
  onDone: () => void;
};

export function StoryCard({ pages, onDone }: Props) {
  const [index, setIndex] = useState(0);
  const page = pages[index];
  const last = index === pages.length - 1;

  const next = () => {
    if (last) onDone();
    else setIndex(index + 1);
  };

  return (
    <Card
      title={page.title}
      actions={[
        { label: 'Skip', onPress: onDone, ghost: true },
        { label: last ? 'Begin' : 'Next', onPress: next },
      ]}
    >
      <View style={styles.image}>
        <StoryImage key={page.scene} scene={page.scene} />
      </View>
      <WritingText key={index} text={page.text} />
      <Text style={styles.count}>{index + 1} / {pages.length}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  image: { alignItems: 'center', alignSelf: 'center', marginVertical: 4 },
  text: { fontFamily: fonts.body, fontSize: 24, lineHeight: 28, color: colors.ink, textAlign: 'center', minHeight: 84 },
  hidden: { opacity: 0 },
  count: { fontFamily: fonts.body, fontSize: 18, color: colors.muted },
});
