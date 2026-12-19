import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TitleLetters } from '../components/splash/TitleLetters';
import { LevelStep } from '../components/levels/LevelStep';
import { levelStatus } from '../game/rules/progress';
import { LEVELS } from '../game/data/levels';
import { colors, fonts } from '../theme';

type Props = {
  unlocked: number;
  onPick: (index: number) => void;
};

/** The menu: the game title over the levels, laid out as a timeline: a line down the page with one stop per level. Later stops stay locked. */
export function LevelsScreen({ unlocked, onPick }: Props) {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
      <View style={styles.top}>
        <TitleLetters size={46} color={colors.cream} />
        <Text style={styles.sub}>Pick a level</Text>
      </View>
      <ScrollView contentContainerStyle={styles.list}>
        {LEVELS.map((level, i) => (
          <LevelStep
            key={level.name}
            number={i + 1}
            name={level.name}
            status={levelStatus(i, unlocked)}
            isBoss={i === LEVELS.length - 1}
            isLast={i === LEVELS.length - 1}
            onPress={() => onPick(i)}
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  top: { alignItems: 'center', paddingTop: 10 },
  sub: { fontFamily: fonts.body, fontSize: 24, color: colors.cream, opacity: 0.8 },
  list: { alignSelf: 'center', padding: 20, width: 380, maxWidth: '100%' },
});
