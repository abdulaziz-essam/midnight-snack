import { Component, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../../theme';

type Props = { children: ReactNode };
type State = { error: Error | null };

/**
 * Catches render errors from Skia or any child (e.g. WASM load failure on web).
 * Shows a plain fallback so the app never shows a blank screen.
 */
export class GameErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <View style={styles.container}>
          <Text style={styles.title}>Something went wrong</Text>
          <Text style={styles.message}>{this.state.error.message}</Text>
        </View>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
    padding: 32,
    gap: 12,
  },
  title: {
    fontFamily: fonts.title,
    fontSize: 32,
    color: colors.red,
    textAlign: 'center',
  },
  message: {
    fontFamily: fonts.body,
    fontSize: 18,
    color: colors.cream,
    textAlign: 'center',
    opacity: 0.7,
  },
});
