export interface StoryPage {
  title: string;
  text: string;
  scene: 'moon' | 'snack' | 'patrol' | 'boss' | 'plug' | 'door';
}

/** Shown before the first level. */
export const PROLOGUE: StoryPage[] = [
  { title: 'Midnight', scene: 'moon', text: 'The house is asleep. The moon is up, and the cookie jar is closed.' },
  { title: 'A little robot', scene: 'snack', text: 'One small robot smelled cookies from across the kitchen. Just one bite, it told itself.' },
  { title: 'The cleaners', scene: 'patrol', text: 'But the vacuums wake at night. They roll in circles and see everything their light touches.' },
  { title: 'The Big Upright', scene: 'boss', text: 'And behind them all sleeps the Big Upright, old, huge and hungry. Don’t wake it.' },
];

/** Shown before the last level. */
export const FINALE: StoryPage[] = [
  { title: 'The cord', scene: 'plug', text: 'The Big Upright is plugged in at the far wall. Its cord crosses the whole floor.' },
  { title: 'The way out', scene: 'door', text: 'Take every cookie, then slip through the pet door before the beam finds you.' },
];

export const storyFor = (levelIndex: number, levelCount: number): StoryPage[] | null => {
  if (levelIndex === 0) return PROLOGUE;
  if (levelIndex === levelCount - 1) return FINALE;
  return null;
};
