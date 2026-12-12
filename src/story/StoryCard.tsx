import { Canvas, Picture } from '@shopify/react-native-skia';
import { useEffect, useMemo, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Card } from '../components/cards/Card';
import { useEntrance } from '../components/paper/useSpring';
import { colors, fonts } from '../theme';
import type { StoryPage } from './pages';
import { StoryTimeline } from './StoryTimeline';
import { buildTimeline, CHAR_SECONDS, segmentAt } from './timeline';
import { SCENE_H, SCENE_W, scenePicture } from './scenes';

/** A cut-out picture that pops onto the page and then floats gently. */
function StoryImage({ scene }: { scene: StoryPage['scene'] }) {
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

/** Handwriting driven by the timeline: shows the first `count` letters; tapping finishes the line. */
function WritingText({ text, count, onFinish }: { text: string; count: number; onFinish: () => void }) {
  return (
    <Pressable onPress={onFinish} accessibilityLabel={text}>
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
  const { segments, total } = useMemo(() => buildTimeline(pages), [pages]);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return undefined;
    let last = Date.now();
    const id = setInterval(() => {
      const now = Date.now();
      const dt = (now - last) / 1000;
      last = now;
      setTime((t) => {
        const next = t + dt;
        if (next >= total) {
          setPlaying(false);
          return total;
        }
        return next;
      });
    }, 50);
    return () => clearInterval(id);
  }, [playing, total]);

  const seg = segmentAt(segments, Math.min(time, total - 0.001));
  const page = pages[seg.index];
  const last = seg.index === pages.length - 1;
  const count = Math.floor(Math.max(0, time - seg.writeStart) / CHAR_SECONDS);

  const next = () => {
    if (last) onDone();
    else setTime(segments[seg.index + 1].start);
  };

  const seek = (t: number) => {
    setTime(t);
    if (t >= total) setPlaying(false);
  };

  const toggle = () => {
    if (!playing && time >= total) setTime(0);
    setPlaying(!playing);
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
      <WritingText text={page.text} count={count} onFinish={() => setTime(seg.writeEnd)} />
      <StoryTimeline segments={segments} total={total} time={time} playing={playing} onSeek={seek} onToggle={toggle} />
    </Card>
  );
}

const styles = StyleSheet.create({
  image: { alignItems: 'center', alignSelf: 'center', marginVertical: 4 },
  text: { fontFamily: fonts.body, fontSize: 24, lineHeight: 28, color: colors.ink, textAlign: 'center', minHeight: 84 },
  hidden: { opacity: 0 },
});
