import { LAYOUT } from '../constants/render';
import type { Vec } from '../game/types';
import type { Layout } from './types';

export const computeLayout = (w: number, h: number, cols: number, rows: number): Layout => {
  const T = Math.min((w - LAYOUT.padding) / (cols + LAYOUT.extraCols), (h - LAYOUT.padding) / (rows + LAYOUT.extraRows));
  return {
    T,
    w,
    h,
    ox: (w - T * cols) / 2,
    oy: (h - T * rows) / 2 + T * LAYOUT.topNudge,
  };
};

export const screenToWorld = (layout: Layout, px: number, py: number): Vec => ({
  x: (px - layout.ox) / layout.T,
  y: (py - layout.oy) / layout.T,
});
