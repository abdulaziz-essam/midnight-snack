import { Skia, type SkCanvas, type SkPicture } from '@shopify/react-native-skia';
import { fill, rect } from '../render/paint';
import { circlePts, cut, ellipsePts, inkLine, layer, rectPts, rrectPts, type Pt } from '../render/pencil';

export const SCENE_W = 300;
export const SCENE_H = 150;
const T = 36;

const NIGHT = '#2e3550';
const FLOOR = '#a9795a';
const CREAM = '#f4ead3';

const poly = (c: SkCanvas, pts: Pt[], color: string, alpha: number) => {
  const pb = Skia.PathBuilder.Make();
  pts.forEach(([x, y], i) => (i ? pb.lineTo(x, y) : pb.moveTo(x, y)));
  pb.close();
  c.drawPath(pb.build(), fill(color, alpha));
};

const backdrop = (c: SkCanvas, seed: number) => {
  cut(c, rectPts(8, 8, SCENE_W - 16, SCENE_H - 16), NIGHT, { T, seed, shade: true, hatchColor: 'rgba(255,255,255,0.08)' });
  for (let i = 0; i < 9; i++) {
    c.drawCircle(24 + ((i * 53) % 250), 22 + ((i * 29) % 50), 1.6, fill(CREAM, 0.8));
  }
  layer(c, rectPts(8, 112, SCENE_W - 16, 30), FLOOR, { T, seed: seed + 1, shade: true });
};

const robot = (c: SkCanvas, x: number, y: number, s: number) => {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  layer(c, rrectPts(-6, -6, 4, 8, 1), '#7e8a96', { T, seed: 31 });
  layer(c, rrectPts(2, -6, 4, 8, 1), '#7e8a96', { T, seed: 32 });
  cut(c, rrectPts(-9, -26, 18, 22, 4), '#c9d3d6', { T, seed: 33, lw: 1.4 });
  cut(c, rrectPts(-12, -46, 24, 18, 6), '#c9d3d6', { T, seed: 34, lw: 1.4 });
  layer(c, rrectPts(-9, -43, 18, 12, 3), '#26324a', { T, seed: 35, lw: 1 });
  c.drawCircle(-4, -37, 1.8, fill('#58f0ff'));
  c.drawCircle(4, -37, 1.8, fill('#58f0ff'));
  c.restore();
};

const cookie = (c: SkCanvas, x: number, y: number, r: number) => {
  cut(c, circlePts(x, y, r, 14), '#d09a55', { T, seed: 41, lw: 1.6 });
  [[-0.4, -0.2], [0.3, -0.35], [0.1, 0.35], [-0.35, 0.3]].forEach(([dx, dy], i) =>
    layer(c, ellipsePts(x + dx * r, y + dy * r, r * 0.16, r * 0.13, 7), '#4a2a14', { T, seed: 42 + i, lw: 1 }));
};

const vacuum = (c: SkCanvas, x: number, y: number, r: number, beam: boolean) => {
  if (beam) poly(c, [[x, y], [x - r * 4.2, y - r * 0.9], [x - r * 4.2, y + r * 1.6]], '#ffd98a', 0.4);
  cut(c, circlePts(x, y, r, 18), '#9b95a3', { T, seed: 51, lw: 1.8 });
  layer(c, circlePts(x, y, r * 0.75, 16), '#6d6875', { T, seed: 52, shade: true, lw: 1.4 });
  layer(c, circlePts(x - r * 0.45, y + r * 0.05, r * 0.2, 8), '#ff4a3a', { T, seed: 53, lw: 1.4 });
  c.drawCircle(x - r * 0.45, y + r * 0.05, r * 0.07, fill('#fff2e8'));
};

const cord = (c: SkCanvas, x0: number, x1: number, y: number) => {
  let px = x0, py = y;
  for (let i = 1; i <= 8; i++) {
    const nx = x0 + ((x1 - x0) * i) / 8, ny = y + Math.sin(i * 1.3) * 8;
    inkLine(c, px, py, nx, ny, 60 + i, T, 0.1);
    px = nx; py = ny;
  }
};

type Scene = (c: SkCanvas) => void;

export const SCENES: Record<string, Scene> = {
  moon: (c) => {
    backdrop(c, 1);
    cut(c, circlePts(215, 52, 24, 16), '#f2e3a6', { T, seed: 2, shade: false, lw: 1.6 });
    c.drawCircle(208, 46, 4, fill('rgba(160,130,60,0.5)'));
    c.drawCircle(222, 60, 5, fill('rgba(160,130,60,0.5)'));
    layer(c, rectPts(40, 34, 70, 66), '#4a5578', { T, seed: 3, shade: true });
    inkLine(c, 75, 34, 75, 100, 4, T, 0.06);
    inkLine(c, 40, 67, 110, 67, 5, T, 0.06);
    cut(c, rrectPts(150, 92, 34, 30, 6), '#b9d3c9', { T, seed: 6, lw: 1.6 });
    layer(c, rrectPts(146, 86, 42, 9, 3), '#9c8f7a', { T, seed: 7, lw: 1.4 });
    cookie(c, 167, 108, 7);
  },
  snack: (c) => {
    backdrop(c, 11);
    robot(c, 90, 128, 1.5);
    cookie(c, 210, 62, 28);
    inkLine(c, 245, 24, 255, 14, 12, T, 0.05);
    inkLine(c, 250, 36, 266, 36, 13, T, 0.05);
    inkLine(c, 176, 20, 168, 12, 14, T, 0.05);
  },
  patrol: (c) => {
    backdrop(c, 21);
    robot(c, 60, 128, 1.2);
    vacuum(c, 230, 108, 22, true);
  },
  boss: (c) => {
    backdrop(c, 31);
    cord(c, 150, 20, 122);
    layer(c, rrectPts(10, 100, 12, 26, 2), CREAM, { T, seed: 32 });
    poly(c, [[196, 80], [20, 60], [20, 138]], '#ffd98a', 0.3);
    vacuum(c, 220, 82, 58, false);
    robot(c, 70, 128, 1);
  },
  plug: (c) => {
    backdrop(c, 41);
    layer(c, rrectPts(230, 70, 20, 44, 3), CREAM, { T, seed: 42 });
    c.drawCircle(240, 84, 2.4, fill('#2b2621'));
    c.drawCircle(240, 100, 2.4, fill('#2b2621'));
    cord(c, 70, 230, 92);
    vacuum(c, 70, 92, 30, false);
    robot(c, 175, 128, 1.1);
  },
  laundry: (c) => {
    backdrop(c, 61);
    cut(c, rrectPts(40, 44, 70, 78, 6), '#c9d3d6', { T, seed: 62, lw: 1.8 });
    layer(c, circlePts(75, 88, 22, 16), '#6b8fb0', { T, seed: 63, shade: true });
    layer(c, circlePts(75, 88, 14, 12), '#b5d4f4', { T, seed: 64 });
    layer(c, rectPts(48, 50, 24, 8), '#9c8f7a', { T, seed: 65 });
    cut(c, rrectPts(170, 82, 56, 40, 6), '#d9b99b', { T, seed: 66, lw: 1.6 });
    layer(c, rrectPts(178, 74, 18, 14, 4), '#b8362b', { T, seed: 67 });
    layer(c, rrectPts(200, 76, 16, 12, 4), '#f4ead3', { T, seed: 68 });
    vacuum(c, 255, 108, 16, false);
  },
  dining: (c) => {
    backdrop(c, 71);
    cut(c, rrectPts(60, 66, 180, 18, 4), '#a9795a', { T, seed: 72, lw: 1.8 });
    layer(c, rectPts(72, 84, 10, 38), '#7a5536', { T, seed: 73 });
    layer(c, rectPts(218, 84, 10, 38), '#7a5536', { T, seed: 74 });
    cookie(c, 150, 58, 10);
    cut(c, rrectPts(20, 80, 28, 42, 4), '#c9955f', { T, seed: 75, lw: 1.4 });
    vacuum(c, 262, 106, 18, true);
  },
  cellar: (c) => {
    backdrop(c, 81);
    for (let i = 0; i < 5; i++) {
      layer(c, rectPts(40 + i * 28, 40 + i * 14, 100 - i * 6, 14), i % 2 ? '#8a6a4a' : '#a9795a', { T, seed: 82 + i, shade: true });
    }
    c.drawCircle(220, 48, 14, fill('#ffe3a8', 0.45));
    cut(c, circlePts(220, 48, 7, 10), '#ffe3a8', { T, seed: 90, shade: false, lw: 1.4 });
    inkLine(c, 220, 20, 220, 41, 91, T, 0.05);
    robot(c, 230, 128, 1.2);
    vacuum(c, 150, 118, 14, true);
  },
  door: (c) => {
    backdrop(c, 51);
    cut(c, rrectPts(110, 54, 80, 70, 8), '#7a5536', { T, seed: 52, lw: 1.8 });
    layer(c, rrectPts(122, 66, 56, 46, 5), '#fff2c0', { T, seed: 53 });
    layer(c, rrectPts(122, 66, 20, 46, 3), '#d9b99b', { T, seed: 54, shade: true });
    robot(c, 60, 128, 1.2);
    cookie(c, 240, 108, 12);
  },
};

const cache = new Map<string, SkPicture>();

export const scenePicture = (name: string): SkPicture => {
  let pic = cache.get(name);
  if (!pic) {
    const rec = Skia.PictureRecorder();
    const c = rec.beginRecording(rect(0, 0, SCENE_W, SCENE_H));
    SCENES[name](c);
    pic = rec.finishRecordingAsPicture();
    cache.set(name, pic);
  }
  return pic;
};

/** Small separate cut-outs the splash screen moves around on its own. */
export type Piece = { picture: SkPicture; w: number; h: number };

const piece = (w: number, h: number, draw: (c: SkCanvas) => void): Piece => {
  const rec = Skia.PictureRecorder();
  const c = rec.beginRecording(rect(0, 0, w, h));
  draw(c);
  return { picture: rec.finishRecordingAsPicture(), w, h };
};

let pieces: { robot: Piece; cookie: Piece; vacuum: Piece } | null = null;

export const splashPieces = () => {
  pieces ??= {
    robot: piece(44, 76, (c) => robot(c, 22, 70, 1.4)),
    cookie: piece(40, 40, (c) => cookie(c, 20, 20, 15)),
    vacuum: piece(136, 70, (c) => vacuum(c, 108, 35, 24, true)),
  };
  return pieces;
};
