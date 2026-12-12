import type { StoryPage } from './pages';

export const CHAR_SECONDS = 0.042;
export const TEXT_DELAY = 0.7;

export interface Segment {
  index: number;
  start: number;
  end: number;
  writeStart: number;
  writeEnd: number;
}

/** Lays the pages out on one clock: picture pops at the start, text writes itself, then a short hold. */
export const buildTimeline = (pages: StoryPage[]) => {
  let cursor = 0;
  const segments: Segment[] = pages.map((page, index) => {
    const writeStart = cursor + TEXT_DELAY;
    const writeEnd = writeStart + page.text.length * CHAR_SECONDS;
    const end = writeEnd + 2.2;
    const seg = { index, start: cursor, end, writeStart, writeEnd };
    cursor = end;
    return seg;
  });
  return { segments, total: cursor };
};

export const segmentAt = (segments: Segment[], t: number) =>
  segments.find((s) => t < s.end) ?? segments[segments.length - 1];

export const formatTime = (t: number) => {
  const s = Math.max(0, Math.floor(t));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
