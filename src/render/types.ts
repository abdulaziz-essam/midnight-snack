import type { SkCanvas } from '@shopify/react-native-skia';
import type { Game } from '../game/Game';
import type { Animator } from './Animator';

export interface Layout {
  T: number;
  ox: number;
  oy: number;
  w: number;
  h: number;
}

export interface DrawContext {
  c: SkCanvas;
  T: number;
  game: Game;
  flicker: number;
  anim: Animator;
  layout: Layout;
}
