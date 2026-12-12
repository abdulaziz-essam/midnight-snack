import { WithSkiaWeb } from '@shopify/react-native-skia/lib/module/web';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from './theme';

export function SkiaGate() {
  return (
    <WithSkiaWeb
      opts={{ locateFile: (file: string) => `/${file}` }}
      getComponent={() => import('./screens/GameScreen')}
      fallback={
        <View style={styles.loading}>
          <Text style={styles.text}>Opening the diary…</Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  text: { fontFamily: fonts.body, color: colors.cream, fontSize: 28 },
});
