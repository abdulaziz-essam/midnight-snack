import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TitleLetters } from '../components/splash/TitleLetters';
import { PaperPanel } from '../components/paper/PaperPanel';
import { levelStatus } from '../game/rules/progress';
import { LEVELS } from '../game/data/levels';
import { colors, fonts } from '../theme';

type Props = {
  unlocked: number;
  onPick: (index: number) => void;
};

const STATUS_TEXT = { done: 'done', open: 'next', locked: 'locked' } as const;

/** The menu: the game title over the levels, laid out as a timeline: a line down the page with one stop per level. Later stops stay locked. */
export function LevelsScreen({ unlocked, onPick }: Props) {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
      <View style={styles.top}>
        <TitleLetters size={46} color={colors.cream} />
        <Text style={styles.sub}>Pick a level</Text>
      </View>
      <ScrollView contentContainerStyle={styles.list}>
        {LEVELS.map((level, i) => {
          const status = levelStatus(i, unlocked);
          const locked = status === 'locked';
          const boss = i === LEVELS.length - 1;
          const last = i === LEVELS.length - 1;
          return (
            <View key={level.name} style={styles.step}>
              <View style={styles.rail}>
                <View style={[styles.node, status === 'done' && styles.nodeDone, status === 'open' && styles.nodeOpen]}>
                  <Text style={styles.nodeText}>{status === 'done' ? '✓' : locked ? '' : i + 1}</Text>
                </View>
                {last ? null : <View style={[styles.line, i >= unlocked && styles.lineDim]} />}
              </View>
              <Pressable
                disabled={locked}
                onPress={() => onPick(i)}
                accessibilityRole="button"
                accessibilityState={{ disabled: locked }}
                accessibilityLabel={`Level ${i + 1}, ${level.name}, ${STATUS_TEXT[status]}`}
                style={[styles.card, locked && styles.cardLocked]}
              >
                <PaperPanel style={styles.row} color={boss && !locked ? colors.redPaper : undefined} seed={40 + i} inset={7}>
                  <Text style={[styles.name, boss && !locked && styles.light]}>{level.name}</Text>
                  <Text style={[styles.tag, boss && !locked && styles.light]}>{boss && !locked ? 'boss' : STATUS_TEXT[status]}</Text>
                </PaperPanel>
              </Pressable>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  top: { alignItems: 'center', paddingTop: 10 },
  sub: { fontFamily: fonts.body, fontSize: 24, color: colors.cream, opacity: 0.8 },
  list: { alignSelf: 'center', padding: 20, width: 380, maxWidth: '100%' },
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
