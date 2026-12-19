import type { SkCanvas } from '@shopify/react-native-skia';
import type { Game } from '../game/engine/Game';
import type { Animator } from './Animator';

export interface Layout {
  tileSize: number;
  offsetX: number;
  offsetY: number;
  width: number;
  height: number;
}

export interface DrawContext {
  canvas: SkCanvas;
  tileSize: number;
  game: Game;
  flicker: number;
  anim: Animator;
  layout: Layout;
}
