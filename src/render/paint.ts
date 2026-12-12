import {
  BlurStyle,
  PaintStyle,
  Skia,
  StrokeCap,
  StrokeJoin,
  TileMode,
  type SkCanvas,
  type SkPaint,
} from '@shopify/react-native-skia';

const CACHE_LIMIT = 800;
const cache = new Map<string, SkPaint>();

const cached = (key: string, make: () => SkPaint) => {
  let paint = cache.get(key);
  if (!paint) {
    if (cache.size > CACHE_LIMIT) cache.clear();
    paint = make();
    cache.set(key, paint);
  }
  return paint;
};

const withAlpha = (paint: SkPaint, alpha: number) => {
  if (alpha !== 1) paint.setAlphaf(paint.getAlphaf() * alpha);
  return paint;
};

export const fill = (color: string, alpha = 1): SkPaint =>
  cached(`f${color}|${alpha.toFixed(2)}`, () => {
    const p = Skia.Paint();
    p.setAntiAlias(true);
    p.setStyle(PaintStyle.Fill);
    p.setColor(Skia.Color(color));
    return withAlpha(p, alpha);
  });

export const stroke = (color: string, width: number, alpha = 1): SkPaint =>
  cached(`s${color}|${width.toFixed(1)}|${alpha.toFixed(2)}`, () => {
    const p = Skia.Paint();
    p.setAntiAlias(true);
    p.setStyle(PaintStyle.Stroke);
    p.setStrokeWidth(width);
    p.setStrokeCap(StrokeCap.Round);
    p.setStrokeJoin(StrokeJoin.Round);
    p.setColor(Skia.Color(color));
    return withAlpha(p, alpha);
  });

export const glow = (color: string, sigma: number, alpha = 1): SkPaint => {
  const p = fill(color, alpha).copy();
  p.setMaskFilter(Skia.MaskFilter.MakeBlur(BlurStyle.Normal, Math.max(0.5, sigma), true));
  return p;
};

export const radial = (x: number, y: number, r: number, stops: [string, number][]) =>
  Skia.Shader.MakeRadialGradient(
    { x, y },
    Math.max(1, r),
    stops.map(([color]) => Skia.Color(color)),
    stops.map(([, pos]) => pos),
    TileMode.Clamp,
  );

export const rect = (x: number, y: number, w: number, h: number) => Skia.XYWHRect(x, y, w, h);

export const oval = (c: SkCanvas, cx: number, cy: number, rx: number, ry: number, p: SkPaint) =>
  c.drawOval(rect(cx - rx, cy - ry, rx * 2, ry * 2), p);

export const rrect = (c: SkCanvas, x: number, y: number, w: number, h: number, r: number, p: SkPaint) =>
  c.drawRRect(Skia.RRectXY(rect(x, y, w, h), r, r), p);

export const line = (c: SkCanvas, x1: number, y1: number, x2: number, y2: number, p: SkPaint) =>
  c.drawLine(x1, y1, x2, y2, p);

export const thin = (T: number, scale = 0.035) => Math.max(1, T * scale);
