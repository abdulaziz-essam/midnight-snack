import { Skia, type SkCanvas, type SkPicture } from '@shopify/react-native-skia';
import { PALETTE } from '../constants/render';
import type { Game } from '../game/engine/Game';
import { isWallCell, TILE, type Grid } from '../game/world/grid';
import { hash } from '../game/world/math';
import { fill, glow, rect, stroke, thin } from './paint';
import {
  boundsOf, CREAM, cut, ellipsePts, hatch, inkLine, layer, rectPts, rrectPts,
  type Pt,
} from './pencil';

const forEachCell = (grid: Grid, fn: (row: number, col: number, x: number, y: number, tile: string) => void, T: number) => {
  for (let r = 0; r < grid.rows; r++) {
    for (let c = 0; c < grid.cols; c++) fn(r, c, c * T, r * T, grid.cells[r][c]);
  }
};

const seedOf = (r: number, c: number, k = 0) => r * 37 + c * 11 + k * 5 + 1;

const drawSheet = (c: SkCanvas, grid: Grid, T: number) => {
  const pad = T * 0.32;
  const W = grid.cols * T, H = grid.rows * T;
  c.drawRect(rect(-pad + T * 0.1, -pad + T * 0.16, W + pad * 2, H + pad * 2), glow('#000000', T * 0.18, 0.4));
  cut(c, rectPts(-pad, -pad, W + pad * 2, H + pad * 2), PALETTE.sheet, { T, seed: 9, shade: false, lit: false, wobble: 0.03, lw: thin(T, 0.05) });
};

const drawFloorTile = (c: SkCanvas, r: number, col: number, x: number, y: number, T: number) => {
  const lw = thin(T, 0.02);
  for (let k = 0; k < 3; k++) {
    const tone = hash(r, col, k) > 0.5 ? PALETTE.floorA : PALETTE.floorB;
    c.drawRect(rect(x + (k * T) / 3, y, T / 3 + 0.5, T + 0.5), fill(tone));
    inkLine(c, x + (k * T) / 3, y, x + (k * T) / 3 + T * 0.01, y + T, seedOf(r, col, k), T, 0.018, PALETTE.seam);
  }
  if (hash(r, col, 7) > 0.6) {
    const sy = y + T * hash(r, col, 8);
    inkLine(c, x, sy, x + T / 3, sy, seedOf(r, col, 7), T, 0.018, PALETTE.seam);
  }
  if (hash(r, col, 11) > 0.82) {
    const pts = ellipsePts(x + T * (0.3 + hash(r, col, 12) * 0.4), y + T * (0.3 + hash(r, col, 13) * 0.4), T * 0.28, T * 0.18, 12);
    const path = Skia.PathBuilder.Make();
    pts.forEach(([px, py], i) => (i ? path.lineTo(px, py) : path.moveTo(px, py)));
    path.close();
    const built = path.build();
    c.drawPath(built, fill(PALETTE.stain));
    hatch(c, built, boundsOf(pts), Math.max(3, T * 0.09), lw, 'rgba(43,38,33,0.25)', seedOf(r, col, 3), -0.7);
  }
  if (hash(r, col, 21) > 0.7) {
    const sx = x + T * hash(r, col, 22), sy = y + T * hash(r, col, 23);
    inkLine(c, sx, sy, sx + T * 0.25, sy + T * 0.08, seedOf(r, col, 21), T, 0.015, PALETTE.scratch);
  }
};

const drawCobweb = (c: SkCanvas, x: number, y: number, T: number) => {
  for (let i = 0; i < 4; i++) {
    const a = (i / 3) * (Math.PI / 2);
    inkLine(c, x, y, x + Math.cos(a) * T * 0.55, y + Math.sin(a) * T * 0.55, 50 + i, T, 0.012, PALETTE.web);
  }
  for (const rr of [0.18, 0.32, 0.46]) {
    const pb = Skia.PathBuilder.Make();
    pb.moveTo(x + rr * T, y);
    pb.quadTo(x + rr * T * 0.62, y + rr * T * 0.62, x, y + rr * T);
    c.drawPath(pb.build(), stroke(PALETTE.web, Math.max(0.6, T * 0.012)));
  }
};

const drawJar = (c: SkCanvas, x: number, y: number, T: number, seed: number) => {
  layer(c, rrectPts(x - T * 0.13, y - T * 0.17, T * 0.26, T * 0.3, T * 0.06), PALETTE.jarGlass, { T, seed });
  layer(c, rrectPts(x - T * 0.1, y - T * 0.02, T * 0.2, T * 0.13, T * 0.04), PALETTE.jarLiquid, { T, seed: seed + 1, shade: true });
  layer(c, rrectPts(x - T * 0.15, y - T * 0.22, T * 0.3, T * 0.07, T * 0.03), PALETTE.jarLid, { T, seed: seed + 2 });
};

const drawCounterBody = (c: SkCanvas, grid: Grid, r: number, col: number, x: number, y: number, T: number) => {
  const frontH = isWallCell(grid, r + 1, col) ? 0 : T * 0.3;
  const top = rect(x - 0.5, y - 0.5, T + 1, T - frontH + 1);
  c.drawRect(top, fill(PALETTE.woodTop));
  for (let i = 0; i < 3; i++) {
    const gy = y + (T - frontH) * (0.2 + i * 0.28 + hash(r, col, i) * 0.08);
    inkLine(c, x, gy, x + T, gy + T * 0.02, seedOf(r, col, i), T, 0.02, PALETTE.woodGrain);
  }
  if (hash(r, col, 31) > 0.75) {
    const cx = x + T * hash(r, col, 32);
    const pts: Pt[] = [[cx, y], [cx + T * 0.08, y + T * 0.2], [cx - T * 0.03, y + T * 0.35], [cx + T * 0.06, y + T * 0.5]];
    const pb = Skia.PathBuilder.Make();
    pts.forEach(([px, py], i) => (i ? pb.lineTo(px, py) : pb.moveTo(px, py)));
    c.drawPath(pb.build(), stroke(PALETTE.woodCrack, thin(T, 0.03)));
  }
  const clip = Skia.PathBuilder.Make();
  clip.addRect(rect(x, y, T, T - frontH));
  hatch(c, clip.build(), { x, y, w: T, h: T - frontH }, Math.max(4, T * 0.13), thin(T, 0.016), 'rgba(43,38,33,0.2)', seedOf(r, col, 9), 0.7);
  if (frontH) {
    const fy = y + T - frontH;
    c.drawRect(rect(x - 0.5, fy, T + 1, frontH), fill(PALETTE.woodFront));
    const fp = Skia.PathBuilder.Make();
    fp.addRect(rect(x, fy, T, frontH));
    hatch(c, fp.build(), { x, y: fy, w: T, h: frontH }, Math.max(3, T * 0.07), thin(T, 0.016), 'rgba(43,38,33,0.35)', seedOf(r, col, 4), -0.8);
    inkLine(c, x, fy, x + T, fy, seedOf(r, col, 6), T, 0.03);
    if (hash(r, col, 9) > 0.5) {
      layer(c, rrectPts(x + T * 0.38, y + T - frontH * 0.6, T * 0.24, frontH * 0.22, frontH * 0.1), PALETTE.handle, { T, seed: seedOf(r, col, 2) });
    }
    if (hash(r, col, 3) > 0.78) drawJar(c, x + T * 0.5, y + (T - frontH) * 0.5, T, seedOf(r, col, 8));
  }
};

const drawBox = (c: SkCanvas, x: number, y: number, T: number, seed: number) => {
  const bx = x + T * 0.08, by = y + T * 0.04, bw = T * 0.84, bh = T * 0.88, frontH = T * 0.24;
  cut(c, rrectPts(bx, by, bw, bh, T * 0.07), PALETTE.box, { T, seed, lw: thin(T, 0.04) });
  layer(c, rrectPts(bx + T * 0.02, by + T * 0.02, bw - T * 0.04, bh - frontH - T * 0.02, T * 0.05), PALETTE.boxTop, { T, seed: seed + 1, shade: true });
  layer(c, rectPts(bx + bw / 2 - T * 0.07, by, T * 0.14, bh - frontH), PALETTE.tape, { T, seed: seed + 2 });
  inkLine(c, bx, by + bh - frontH, bx + bw, by + bh - frontH, seed + 3, T, 0.04);
};

const drawStatic = (c: SkCanvas, grid: Grid, T: number) => {
  drawSheet(c, grid, T);
  forEachCell(grid, (r, col, x, y, tile) => {
    if (tile !== TILE.wall) drawFloorTile(c, r, col, x, y, T);
  }, T);
  const shadow = fill(PALETTE.shadow);
  forEachCell(grid, (_r, _col, x, y, tile) => {
    if (tile === TILE.wall) c.drawRect(rect(x + T * 0.1, y + T * 0.16, T, T), shadow);
    if (tile === TILE.hide) c.drawRRect(Skia.RRectXY(rect(x + T * 0.16, y + T * 0.2, T * 0.84, T * 0.84), T * 0.08, T * 0.08), shadow);
  }, T);
  forEachCell(grid, (r, col, x, y, tile) => {
    if (tile !== TILE.wall && isWallCell(grid, r - 1, col) && isWallCell(grid, r, col - 1)) drawCobweb(c, x, y, T);
  }, T);

  // Counters are one cut-out: cream border round the group, fill per cell, ink only on exposed edges.
  const bw = thin(T, 0.13);
  forEachCell(grid, (r, col, x, y, tile) => {
    if (tile !== TILE.wall) return;
    const pb = Skia.PathBuilder.Make();
    pb.addRect(rect(x, y, T, T));
    c.drawPath(pb.build(), stroke(CREAM, bw, 1));
  }, T);
  forEachCell(grid, (r, col, x, y, tile) => {
    if (tile === TILE.wall) drawCounterBody(c, grid, r, col, x, y, T);
  }, T);
  forEachCell(grid, (r, col, x, y, tile) => {
    if (tile !== TILE.wall) return;
    const lw = 0.04;
    const s = seedOf(r, col, 15);
    if (!isWallCell(grid, r - 1, col)) inkLine(c, x, y, x + T, y, s, T, lw);
    if (!isWallCell(grid, r + 1, col)) inkLine(c, x, y + T, x + T, y + T, s + 1, T, lw);
    if (!isWallCell(grid, r, col - 1)) inkLine(c, x, y, x, y + T, s + 2, T, lw);
    if (!isWallCell(grid, r, col + 1)) inkLine(c, x + T, y, x + T, y + T, s + 3, T, lw);
  }, T);
  forEachCell(grid, (r, col, x, y, tile) => {
    if (tile === TILE.hide) drawBox(c, x, y, T, seedOf(r, col, 40));
  }, T);
};

export class StaticLayer {
  private picture: SkPicture | null = null;
  private key = '';

  get(game: Game, T: number) {
    const key = `${game.version}|${T.toFixed(2)}`;
    if (!this.picture || key !== this.key) {
      const recorder = Skia.PictureRecorder();
      const canvas = recorder.beginRecording(rect(-T * 1.5, -T * 1.5, (game.cols + 3) * T, (game.rows + 3) * T));
      drawStatic(canvas, game.grid, T);
      this.picture = recorder.finishRecordingAsPicture();
      this.key = key;
    }
    return this.picture;
  }
}
