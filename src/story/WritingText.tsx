import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, fonts } from '../theme';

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

const styles = StyleSheet.create({
  text: { fontFamily: fonts.body, fontSize: 24, lineHeight: 28, color: colors.ink, textAlign: 'center', minHeight: 84 },
  hidden: { opacity: 0 },
});
