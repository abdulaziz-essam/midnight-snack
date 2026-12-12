import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../../theme';

type Props = {
  label: string;
  value: string;
  danger?: boolean;
};

export const Stat = memo(function Stat({ label, value, danger = false }: Props) {
  return (
    <View style={styles.stat} accessible accessibilityLabel={`${label} ${value}`}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, danger && styles.danger]}>{value}</Text>
    </View>
  );
});

const styles = StyleSheet.create({
  stat: { alignItems: 'center' },
  label: { fontFamily: fonts.body, fontSize: 17, lineHeight: 17, color: colors.muted },
  value: { fontFamily: fonts.title, fontSize: 26, lineHeight: 26, color: colors.ink, fontVariant: ['tabular-nums'] },
  danger: { color: colors.red },
});
