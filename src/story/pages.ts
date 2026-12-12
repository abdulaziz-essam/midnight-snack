export interface StoryPage {
  title: string;
  text: string;
  scene: 'moon' | 'snack' | 'patrol' | 'boss' | 'plug' | 'door' | 'laundry' | 'dining' | 'cellar';
}

/** Shown before the first level. */
export const PROLOGUE: StoryPage[] = [
  { title: 'Midnight', scene: 'moon', text: 'The house is asleep. The moon is up, and the cookie jar is closed.' },
  { title: 'A little robot', scene: 'snack', text: 'One small robot smelled cookies from across the kitchen. Just one bite, it told itself.' },
  { title: 'The cleaners', scene: 'patrol', text: 'But the vacuums wake at night. They roll in circles and see everything their light touches.' },
  { title: 'The Big Upright', scene: 'boss', text: 'And behind them all sleeps the Big Upright, old, huge and hungry. Don’t wake it.' },
];

const LAUNDRY: StoryPage[] = [
  { title: 'The laundry room', scene: 'laundry', text: 'Damp socks, humming machines. The corridors here are narrow, and the vacuums cross in the middle.' },
  { title: 'A deep hum', scene: 'boss', text: 'Somewhere behind the wall, something much bigger is humming along.' },
];

const DINING: StoryPage[] = [
  { title: 'The dining room', scene: 'dining', text: 'A big table, an open floor and nowhere to run. Use the boxes, and watch the long beams.' },
];

const CELLAR: StoryPage[] = [
  { title: 'The cellar', scene: 'cellar', text: 'Down the stairs it is darker still. The lamp flickers, and the walls are close.' },
];

const CORD_HALL: StoryPage[] = [
  { title: 'The cord hall', scene: 'plug', text: 'Cables crawl along the floor, all leading one way. Follow the cord, and you find its owner.' },
];

/** Shown before the boss level. */
export const BOSS_STORY: StoryPage[] = [
  { title: 'It wakes', scene: 'boss', text: 'The Big Upright opens its one red eye. Its beam sweeps the kitchen like a lighthouse.' },
  { title: 'The plug', scene: 'plug', text: 'It is plugged in at the far wall. Take every cookie, then pull the plug.' },
  { title: 'The way out', scene: 'door', text: 'When it falls silent, the pet door opens. Hide in the boxes when it charges.' },
];

const BY_LEVEL: Record<number, StoryPage[]> = {
  0: PROLOGUE,
  2: LAUNDRY,
  3: DINING,
  4: CELLAR,
  5: CORD_HALL,
};

export const storyFor = (levelIndex: number, levelCount: number): StoryPage[] | null => {
  if (levelIndex === levelCount - 1) return BOSS_STORY;
  return BY_LEVEL[levelIndex] ?? null;
};
