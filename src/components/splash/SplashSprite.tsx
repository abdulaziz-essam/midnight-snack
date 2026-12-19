import { Canvas, Picture } from '@shopify/react-native-skia';
import { Animated } from 'react-native';
import type { Piece } from '../../story/scenes';

/** A small cut-out placed absolutely on the splash desk; the caller animates it through `style`. */
export function SplashSprite({ piece, style }: { piece: Piece; style?: object }) {
  return (
    <Animated.View style={[{ position: 'absolute', width: piece.w, height: piece.h }, style]}>
      <Canvas style={{ width: piece.w, height: piece.h }}>
        <Picture picture={piece.picture} />
      </Canvas>
    </Animated.View>
  );
}
