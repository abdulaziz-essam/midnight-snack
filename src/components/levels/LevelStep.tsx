import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { LevelStatus } from '../../game/rules/progress';
import { colors, fonts } from '../../theme';
import { PaperPanel } from '../paper/PaperPanel';

const STATUS_TEXT = { done: 'done', open: 'next', locked: 'locked' } as const;

type Props = {
  number: number;
  name: string;
  status: LevelStatus;
  isBoss: boolean;
  isLast: boolean;
  onPress: () => void;
};

/** One stop on the level timeline: a node on the line and a paper tag. Locked stops cannot be pressed. */
export function LevelStep({ number, name, status, isBoss, isLast, onPress }: Props) {
  const locked = status === 'locked';
  const lit = isBoss && !locked;
  return (
    <View style={styles.step}>
      <View style={styles.rail}>
        <View style={[styles.node, status === 'done' && styles.nodeDone, status === 'open' && styles.nodeOpen]}>
          <Text style={styles.nodeText}>{status === 'done' ? '✓' : locked ? '' : number}</Text>
        </View>
        {isLast ? null : <View style={[styles.line, status !== 'done' && styles.lineDim]} />}
      </View>
      <Pressable
        disabled={locked}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityState={{ disabled: locked }}
        accessibilityLabel={`Level ${number}, ${name}, ${STATUS_TEXT[status]}`}
        style={[styles.card, locked && styles.cardLocked]}
      >
        <PaperPanel style={styles.row} color={lit ? colors.redPaper : undefined} seed={39 + number} inset={7}>
          <Text style={[styles.name, lit && styles.light]}>{name}</Text>
          <Text style={[styles.tag, lit && styles.light]}>{lit ? 'boss' : STATUS_TEXT[status]}</Text>
        </PaperPanel>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  step: { flexDirection: 'row', gap: 14 },
  rail: { alignItems: 'center', width: 40 },
  node: { width: 40, height: 40, borderRadius: 20, borderWidth: 3, borderColor: 'rgba(244,234,211,0.3)', alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  nodeDone: { backgroundColor: colors.cream, borderColor: colors.cream },
  nodeOpen: { borderColor: colors.cream, backgroundColor: colors.redPaper },
  nodeText: { fontFamily: fonts.title, fontSize: 22, color: colors.ink },
  line: { flex: 1, width: 3, minHeight: 26, backgroundColor: colors.cream },
  lineDim: { backgroundColor: 'rgba(244,234,211,0.25)' },
  card: { flex: 1, paddingBottom: 18 },
  cardLocked: { opacity: 0.4 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, paddingHorizontal: 18 },
  name: { fontFamily: fonts.title, fontSize: 26, color: colors.ink, flex: 1 },
  tag: { fontFamily: fonts.body, fontSize: 20, color: colors.muted },
  light: { color: colors.cream },
});
