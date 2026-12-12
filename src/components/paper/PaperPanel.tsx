import { Canvas, Picture, Skia } from '@shopify/react-native-skia';
import { useMemo, useState, type ReactNode } from 'react';
import { StyleSheet, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import { fill, glow, rect } from '../../render/paint';
import { cut, rrectPts } from '../../render/pencil';
import { colors } from '../../theme';

type Props = {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  color?: string;
  seed?: number;
  shade?: boolean;
  inset?: number;
  radius?: number;
  accessibilityViewIsModal?: boolean;
};

/** A cut-out sheet behind its children: cream torn border, flat colour, pencil hatching, wobbly ink outline. */
export function PaperPanel({ children, style, color = colors.paper, seed = 1, shade = true, inset = 7, radius = 7, accessibilityViewIsModal }: Props) {
  const [size, setSize] = useState({ w: 0, h: 0 });

  const picture = useMemo(() => {
    if (!size.w || !size.h) return null;
    const rec = Skia.PictureRecorder();
    const c = rec.beginRecording(rect(0, 0, size.w, size.h));
    const pts = rrectPts(inset, inset, size.w - inset * 2, size.h - inset * 2, radius);
    c.drawRect(rect(inset + 2, inset + 4, size.w - inset * 2, size.h - inset * 2), glow('#000000', 5, 0.3));
    cut(c, pts, color, { T: 44, seed, shade, wobble: 0.03, hatchGap: 5 });
    c.drawRect(rect(0, 0, 0, 0), fill('#000000', 0));
    return rec.finishRecordingAsPicture();
  }, [size, color, seed, shade, inset, radius]);

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize((s) => (Math.abs(s.w - width) < 1 && Math.abs(s.h - height) < 1 ? s : { w: width, h: height }));
  };

  return (
    <View style={style} onLayout={onLayout} accessibilityViewIsModal={accessibilityViewIsModal}>
      <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
        {picture ? <Picture picture={picture} /> : null}
      </Canvas>
      {children}
    </View>
  );
}
