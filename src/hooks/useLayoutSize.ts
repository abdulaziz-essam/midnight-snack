import { useCallback, useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';

export interface Size {
  width: number;
  height: number;
}

export function useLayoutSize() {
  const [size, setSize] = useState<Size>({ width: 0, height: 0 });

  const onLayout = useCallback((e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize({ width, height });
  }, []);

  return { size, onLayout };
}
