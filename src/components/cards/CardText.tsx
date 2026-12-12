import type { ReactNode } from 'react';
import { StyleSheet, Text } from 'react-native';
import { colors, fonts } from '../../theme';

export function CardText({ children }: { children: ReactNode }) {
  return <Text style={styles.body}>{children}</Text>;
}

const styles = StyleSheet.create({
  body: { fontFamily: fonts.body, fontSize: 24, lineHeight: 28, color: colors.ink, alignSelf: 'stretch' },
});
