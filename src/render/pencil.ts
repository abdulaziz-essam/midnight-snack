import { ClipOp, Skia, type SkCanvas, type SkPath, type SkPicture } from '@shopify/react-native-skia';
import { fill, rect, stroke } from './paint';

export const INK = '#2b2621';
export const CREAM = '#f4ead3';
export const SHADE = 'rgba(43,38,33,0.22)';

export type Pt = [number, number];

// Deterministic pseudo random, so hand-drawn wobble never shivers between frames.
export const rng = (seed: number) => {
  let s = Math.abs(Math.floor(seed * 1000) % 233280);
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
};

const jitter = (pts: Pt[], seed: number, amp: number): Pt[] => {
  const r = rng(seed);
  return pts.map(([x, y]) => [x + (r() - 0.5) * 2 * amp, y + (r() - 0.5) * 2 * amp]);
};

// Smooth path through wobbly points, like a pen following a shape by eye.
const smoothPath = (pts: Pt[], closed: boolean): SkPath => {
  const pb = Skia.PathBuilder.Make();
  const n = pts.length;
  if (n < 2) return pb.build();
  if (!closed) {
    pb.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < n - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
      pb.quadTo(pts[i][0], pts[i][1], mx, my);
    }
    pb.lineTo(pts[n - 1][0], pts[n - 1][1]);
    return pb.build();
  }
  const mid = (i: number): Pt => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
  const m0 = mid(0);
  pb.moveTo(m0[0], m0[1]);
  for (let i = 1; i <= n; i++) {
    const m = mid(i);
    pb.quadTo(pts[i % n][0], pts[i % n][1], m[0], m[1]);
  }
  pb.close();
  return pb.build();
};

export const ellipsePts = (cx: number, cy: number, rx: number, ry: number, n = 14): Pt[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] as Pt;
  });

export const circlePts = (cx: number, cy: number, r: number, n = 14): Pt[] => ellipsePts(cx, cy, r, r, n);

export const rectPts = (x: number, y: number, w: number, h: number): Pt[] => [
  [x, y], [x + w / 2, y], [x + w, y], [x + w, y + h / 2], [x + w, y + h], [x + w / 2, y + h], [x, y + h], [x, y + h / 2],
];

export const rrectPts = (x: number, y: number, w: number, h: number, r: number): Pt[] => {
  const k = r * 0.3;
  return [
    [x + r, y], [x + w - r, y], [x + w - k, y + k], [x + w, y + r],
    [x + w, y + h - r], [x + w - k, y + h - k], [x + w - r, y + h],
    [x + r, y + h], [x + k, y + h - k], [x, y + h - r], [x, y + r], [x + k, y + k],
  ];
};

export const bumpsPts = (cx: number, cy: number, rx: number, ry: number, n: number, amp = 0.16): Pt[] =>
  Array.from({ length: n * 6 }, (_, i) => {
    const a = (i / (n * 6)) * Math.PI * 2;
    const r = 1 + amp * Math.abs(Math.sin((a * n) / 2)) - amp / 2;
    return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r] as Pt;
  });

export interface PieceOpts {
  seed?: number;
  /** pixel size of one tile; scales line weights */
  T: number;
  shade?: boolean;
  border?: boolean;
  wobble?: number;
  lw?: number;
  hatchGap?: number;
  hatchAngle?: number;
  hatchColor?: string;
}

interface Box { x: number; y: number; w: number; h: number }

export const hatch = (c: SkCanvas, path: SkPath, box: Box, gap: number, lw: number, color: string, seed: number, angle = 0.8) => {
  const r = rng(seed + 5);
  const pb = Skia.PathBuilder.Make();
  const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
  const reach = Math.hypot(box.w, box.h) / 2 + gap;
  const dx = Math.cos(angle), dy = Math.sin(angle), nx = -dy, ny = dx;
  for (let o = -reach; o <= reach; o += gap) {
    const j = (r() - 0.5) * gap * 0.3;
    const sx = cx + nx * (o + j) - dx * reach, sy = cy + ny * (o + j) - dy * reach;
    const ex = cx + nx * (o + j) + dx * reach, ey = cy + ny * (o + j) + dy * reach;
    pb.moveTo(sx, sy);
    pb.quadTo((sx + ex) / 2 + nx * (r() - 0.5) * gap * 0.5, (sy + ey) / 2 + ny * (r() - 0.5) * gap * 0.5, ex, ey);
  }
  c.save();
  c.clipPath(path, ClipOp.Intersect, true);
  c.drawPath(pb.build(), stroke(color, lw));
  c.restore();
};

export const boundsOf = (pts: Pt[]): Box => {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of pts) {
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
};

const outline = (c: SkCanvas, pts: Pt[], closed: boolean, seed: number, amp: number, lw: number, color = INK) => {
  c.drawPath(smoothPath(jitter(pts, seed, amp), closed), stroke(color, lw, 0.95));
  c.drawPath(smoothPath(jitter(pts, seed + 101, amp), closed), stroke(color, lw * 0.7, 0.55));
};

/** A cut-out piece: torn cream border, flat colour, pencil hatching, double hand-drawn ink outline. */
export const cut = (c: SkCanvas, pts: Pt[], color: string, o: PieceOpts) => {
  const seed = o.seed ?? 3;
  const amp = (o.wobble ?? 0.014) * o.T;
  const lw = o.lw ?? Math.max(1, o.T * 0.035);
  const body = smoothPath(jitter(pts, seed, amp), true);
  if (o.border !== false) c.drawPath(smoothPath(jitter(pts, seed + 7, amp * 1.6), true), stroke(CREAM, lw * 3.4));
  c.drawPath(body, fill(color));
  if (o.shade !== false) hatch(c, body, boundsOf(pts), o.hatchGap ?? Math.max(3, o.T * 0.1), lw * 0.45, o.hatchColor ?? SHADE, seed, o.hatchAngle);
  outline(c, pts, true, seed + 13, amp, lw);
};

/** A piece laid on another: colour and outline, no paper border. */
export const layer = (c: SkCanvas, pts: Pt[], color: string, o: PieceOpts) =>
  cut(c, pts, color, { ...o, border: false, shade: o.shade ?? false, lw: o.lw ?? Math.max(1, o.T * 0.028) });

export const inkLine = (c: SkCanvas, x1: number, y1: number, x2: number, y2: number, seed: number, T: number, width = 0.03, color = INK) => {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  outline(c, [[x1, y1], [mx, my], [x2, y2]], false, seed, T * 0.008, Math.max(1, T * width), color);
};

/** Paper grain: tiny warm and light specks. */
export const grainPicture = (w: number, h: number, seed = 1): SkPicture => {
  const rec = Skia.PictureRecorder();
  const c = rec.beginRecording(rect(0, 0, w, h));
  const r = rng(seed);
  const dark = fill('#5a3c1e', 0.07), light = fill('#ffffff', 0.14);
  const n = Math.min(12000, Math.floor((w * h) / 140));
  for (let i = 0; i < n; i++) c.drawRect(rect(r() * w, r() * h, 2, 2), r() < 0.5 ? dark : light);
  return rec.finishRecordingAsPicture();
};

const sprites = new Map<string, SkPicture>();

/** Records a drawing once and replays it; local coordinates are centred on the origin. */
export const sprite = (key: string, T: number, draw: (c: SkCanvas) => void): SkPicture => {
  let pic = sprites.get(key);
  if (!pic) {
    if (sprites.size > 300) sprites.clear();
    const rec = Skia.PictureRecorder();
    const c = rec.beginRecording(rect(-T * 2, -T * 3, T * 4, T * 5));
    draw(c);
    pic = rec.finishRecordingAsPicture();
    sprites.set(key, pic);
  }
  return pic;
};

export const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

/** Gentle springy pop: 0, slight overshoot, 1. */
export const springPop = (t: number) => (t <= 0 ? 0 : 1 - Math.exp(-5.5 * t) * Math.cos(9 * t));
