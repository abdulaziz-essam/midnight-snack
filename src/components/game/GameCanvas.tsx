import { Canvas, Picture, type SkPicture } from '@shopify/react-native-skia';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

type Props = {
  picture: SkPicture | null;
};

export const GameCanvas = memo(function GameCanvas({ picture }: Props) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Canvas style={StyleSheet.absoluteFill}>{picture ? <Picture picture={picture} /> : null}</Canvas>
    </View>
  );
});
