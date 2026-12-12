import { Caveat_500Medium, Caveat_700Bold } from '@expo-google-fonts/caveat';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SkiaGate } from './src/SkiaGate';
import { colors } from './src/theme';

export default function App() {
  const [fontsLoaded] = useFonts({ Caveat_500Medium, Caveat_700Bold });

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      {fontsLoaded ? <SkiaGate /> : <View style={{ flex: 1, backgroundColor: colors.bg }} />}
    </SafeAreaProvider>
  );
}
