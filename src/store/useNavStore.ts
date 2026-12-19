import { create } from 'zustand';

export type ScreenView = 'logo' | 'menu' | 'game';

interface NavStore {
  view: ScreenView;
  /** Levels whose story pages were already shown this session. */
  seenStories: number[];
  goMenu: () => void;
  goGame: () => void;
  markStorySeen: (levelIndex: number) => void;
}

/** On web, `?level=N` goes straight into the game (handy for testing); otherwise the logo comes first. */
const firstView = (): ScreenView => {
  const search = (globalThis as { location?: { search?: string } }).location?.search ?? '';
  return new URLSearchParams(search).has('level') ? 'game' : 'logo';
};

/** Which screen is showing, and which stories have been read. */
export const useNavStore = create<NavStore>((set) => ({
  view: firstView(),
  seenStories: [],
  goMenu: () => set({ view: 'menu' }),
  goGame: () => set({ view: 'game' }),
  markStorySeen: (levelIndex) => set((s) => (s.seenStories.includes(levelIndex) ? s : { seenStories: [...s.seenStories, levelIndex] })),
}));
