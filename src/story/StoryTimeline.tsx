import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type GestureResponderEvent } from 'react-native';
import { PaperPanel } from '../components/paper/PaperPanel';
import { colors, fonts } from '../theme';
import { formatTime, type Segment } from './timeline';

const LABEL_W = 58;
const TRACKS = ['Title', 'Picture', 'Text'] as const;

type Props = {
  segments: Segment[];
  total: number;
  time: number;
  playing: boolean;
  onSeek: (t: number) => void;
  onToggle: () => void;
};

/** A Timeliner-style strip: tracks with keyframes, a ruler, a playhead you can drag, and play/pause. */
export function StoryTimeline({ segments, total, time, playing, onSeek, onToggle }: Props) {
  const [width, setWidth] = useState(0);
  const x = (t: number) => (total ? (t / total) * width : 0);

  const seekFrom = (e: GestureResponderEvent) => {
    if (!width) return;
    onSeek(Math.min(total, Math.max(0, (e.nativeEvent.locationX / width) * total)));
  };

  const ticks: number[] = [];
  for (let t = 0; t <= total; t += 5) ticks.push(t);

  return (
    <PaperPanel style={styles.panel} color={colors.cream} seed={61} inset={5} radius={4} shade={false}>
      <View style={styles.bar}>
        <Pressable onPress={onToggle} accessibilityRole="button" accessibilityLabel={playing ? 'Pause story' : 'Play story'} style={styles.play}>
          <Text style={styles.playText}>{playing ? 'Pause' : 'Play'}</Text>
        </Pressable>
        <Text style={styles.clock}>{formatTime(time)} / {formatTime(total)}</Text>
      </View>
      <View style={styles.body}>
        <View style={styles.labels}>
          <View style={styles.ruleSpacer} />
          {TRACKS.map((name) => (
            <Text key={name} style={styles.label}>{name}</Text>
          ))}
        </View>
        <View
          style={styles.area}
          onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
          onStartShouldSetResponder={() => true}
          onMoveShouldSetResponder={() => true}
          onResponderGrant={seekFrom}
          onResponderMove={seekFrom}
        >
          <View style={styles.ruler} pointerEvents="none">
            {ticks.map((t) => (
              <Text key={t} style={[styles.tick, { left: x(t) }]}>{t}s</Text>
            ))}
          </View>
          {TRACKS.map((name, row) => (
            <View key={name} style={[styles.row, row % 2 ? styles.rowOdd : null]} pointerEvents="none">
              {segments.map((s) =>
                name === 'Text' ? (
                  <View key={s.index} style={[styles.range, { left: x(s.writeStart), width: Math.max(3, x(s.writeEnd) - x(s.writeStart)) }]} />
                ) : (
                  <View key={s.index} style={[styles.key, { left: x(s.start) - 5 }]} />
                ),
              )}
            </View>
          ))}
          <View style={[styles.head, { left: x(time) - 1 }]} pointerEvents="none">
            <View style={styles.headCap} />
          </View>
        </View>
      </View>
    </PaperPanel>
  );
}

const styles = StyleSheet.create({
  panel: { alignSelf: 'stretch', paddingHorizontal: 14, paddingVertical: 12, gap: 6 },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  play: { paddingHorizontal: 12, paddingVertical: 1, borderWidth: 2, borderColor: colors.ink, borderRadius: 4, backgroundColor: colors.kraft },
  playText: { fontFamily: fonts.title, fontSize: 20, color: colors.ink },
  clock: { fontFamily: fonts.body, fontSize: 20, color: colors.muted },
  body: { flexDirection: 'row' },
  labels: { width: LABEL_W },
  ruleSpacer: { height: 18 },
  label: { fontFamily: fonts.body, fontSize: 18, height: 24, lineHeight: 24, color: colors.ink },
  area: { flex: 1, position: 'relative' },
  ruler: { height: 18 },
  tick: { position: 'absolute', top: 0, fontFamily: fonts.body, fontSize: 14, color: colors.muted },
  row: { height: 24, borderTopWidth: 1, borderTopColor: 'rgba(43,38,33,0.25)', justifyContent: 'center' },
  rowOdd: { backgroundColor: 'rgba(43,38,33,0.05)' },
  key: { position: 'absolute', top: 7, width: 10, height: 10, backgroundColor: colors.red, borderWidth: 1.5, borderColor: colors.ink, transform: [{ rotate: '45deg' }] },
  range: { position: 'absolute', top: 6, height: 12, backgroundColor: colors.redPaper, borderWidth: 1.5, borderColor: colors.ink, borderRadius: 3, opacity: 0.85 },
  head: { position: 'absolute', top: 0, bottom: 0, width: 2, backgroundColor: colors.red },
  headCap: { position: 'absolute', top: 0, left: -4, width: 10, height: 10, borderRadius: 5, backgroundColor: colors.red, borderWidth: 1.5, borderColor: colors.ink },
});
