import { LAYOUT } from '../constants/render';
import type { Vec } from '../game/types';
import type { Layout } from './types';

export const computeLayout = (w: number, h: number, cols: number, rows: number): Layout => {
  const tileSize = Math.min((w - LAYOUT.padding) / (cols + LAYOUT.extraCols), (h - LAYOUT.padding) / (rows + LAYOUT.extraRows));
  return {
    tileSize,
    width: w,
    height: h,
    offsetX: (w - tileSize * cols) / 2,
    offsetY: (h - tileSize * rows) / 2 + tileSize * LAYOUT.topNudge,
  };
};

export const screenToWorld = (layout: Layout, px: number, py: number): Vec => ({
  x: (px - layout.offsetX) / layout.tileSize,
  y: (py - layout.offsetY) / layout.tileSize,
});
